import { supabase } from './supabase';
import type { Child } from '../store/useAppStore';

export async function fetchUserFirstChild(userId: string): Promise<Child | null> {
  const { data: memberships, error: mErr } = await supabase
    .from('family_members')
    .select('family_id')
    .eq('user_id', userId)
    .limit(1);
  if (mErr) throw mErr;
  if (!memberships || memberships.length === 0) return null;

  const familyId = memberships[0].family_id;
  const { data: children, error: cErr } = await supabase
    .from('children')
    .select('*')
    .eq('family_id', familyId)
    .order('created_at', { ascending: true })
    .limit(1);
  if (cErr) throw cErr;
  return children?.[0] ?? null;
}

export async function createFamilyWithChild(params: {
  userId: string;
  familyName: string;
  childName: string;
  birthdate: string;
  gender: 'boy' | 'girl';
}): Promise<Child> {
  const { data: family, error: fErr } = await supabase
    .from('families')
    .insert({ name: params.familyName, created_by: params.userId })
    .select()
    .single();
  if (fErr) throw fErr;

  const { error: mErr } = await supabase
    .from('family_members')
    .insert({ family_id: family.id, user_id: params.userId, role: 'admin' });
  if (mErr) throw mErr;

  const { data: child, error: cErr } = await supabase
    .from('children')
    .insert({
      family_id: family.id,
      name: params.childName,
      birthdate: params.birthdate,
      gender: params.gender,
    })
    .select()
    .single();
  if (cErr) throw cErr;

  return child as Child;
}

export type MemoryPhoto = {
  id: string;
  storage_path: string;
  thumb_path?: string | null;
  width?: number | null;
  height?: number | null;
  signed_url?: string;
  thumb_url?: string;
};

export type MemoryWithPhotos = {
  id: string;
  child_id: string;
  date: string;
  note: string | null;
  location: string | null;
  milestone_type: string | null;
  created_by: string;
  created_at: string;
  photos: MemoryPhoto[];
};

export async function fetchMemories(childId: string): Promise<MemoryWithPhotos[]> {
  const { data, error } = await supabase
    .from('memories')
    .select('*, memory_photos(id, storage_path, thumb_path, width, height)')
    .eq('child_id', childId)
    .order('date', { ascending: false });
  if (error) throw error;

  const memories: MemoryWithPhotos[] = (data ?? []).map((m: any) => ({
    ...m,
    photos: m.memory_photos ?? [],
  }));

  const allPaths: string[] = [];
  memories.forEach((m) =>
    m.photos.forEach((p) => {
      allPaths.push(p.storage_path);
      if (p.thumb_path) allPaths.push(p.thumb_path);
    })
  );

  if (allPaths.length > 0) {
    const { data: signed, error: sErr } = await supabase.storage
      .from('memories')
      .createSignedUrls(allPaths, 60 * 60 * 24);
    if (sErr) console.warn('[Peak] signed url error', sErr);
    const urlMap = new Map(signed?.map((s: any) => [s.path, s.signedUrl]) ?? []);
    memories.forEach((m) =>
      m.photos.forEach((p) => {
        p.signed_url = urlMap.get(p.storage_path);
        if (p.thumb_path) p.thumb_url = urlMap.get(p.thumb_path);
      })
    );
  }
  return memories;
}

export async function createInvitation(params: {
  familyId: string;
  userId: string;
  role?: 'admin' | 'contributor' | 'viewer';
}) {
  // Karışabilen karakterleri (0/O, 1/I/L) çıkardık — okuma/yazma hatasını önler
  const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  const expires = new Date();
  expires.setDate(expires.getDate() + 14);
  const { data, error } = await supabase
    .from('invitations')
    .insert({
      family_id: params.familyId,
      code,
      role: params.role ?? 'contributor',
      expires_at: expires.toISOString(),
      created_by: params.userId,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateChild(params: {
  childId: string;
  name: string;
  birthdate: string;
  gender: 'boy' | 'girl';
}) {
  const { data, error } = await supabase
    .from('children')
    .update({ name: params.name, birthdate: params.birthdate, gender: params.gender })
    .eq('id', params.childId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function fetchFamilyMembers(familyId: string) {
  const { data, error } = await supabase
    .from('family_members')
    .select('role, user:users(id, name, email, avatar_url)')
    .eq('family_id', familyId);
  if (error) throw error;
  return (data ?? []) as Array<{
    role: 'admin' | 'contributor' | 'viewer';
    user: { id: string; name: string | null; email: string | null; avatar_url: string | null };
  }>;
}

export async function updateUserName(userId: string, name: string) {
  const { error } = await supabase.from('users').update({ name }).eq('id', userId);
  if (error) throw error;
}

export async function joinFamilyByCode(params: { code: string; userId: string }) {
  // RLS-safe: davet kodu kontrolü ve aileye katılma server tarafında yapılır
  const cleanCode = params.code.toUpperCase().replace(/[^A-Z0-9]/g, '');
  console.log('[Peak][join] cleaned code:', cleanCode, 'len:', cleanCode.length);

  const { data, error } = await supabase.rpc('accept_invitation', {
    invite_code: cleanCode,
  });

  if (error) {
    // Hata detaylarını logla ki kullanıcı bize bildirebilsin
    console.log('[Peak][join] rpc error:', JSON.stringify(error));
    const raw = error.message || '';
    const lower = raw.toLowerCase();

    // Eğer fonksiyon yoksa Postgres "function ... does not exist" / PGRST202 döner
    if (lower.includes('does not exist') || (error as any).code === 'PGRST202') {
      throw new Error(
        `Sunucu kurulumu eksik (accept_invitation RPC bulunamadı). Lütfen geliştiriciyle iletişime geç. Kod: ${cleanCode}`
      );
    }

    if (lower.includes('invalid_code')) throw new Error(`Geçersiz davet kodu (${cleanCode})`);
    if (lower.includes('already_used')) throw new Error('Bu davet kodu daha önce kullanılmış');
    if (lower.includes('expired')) throw new Error('Davet kodunun süresi dolmuş');
    if (lower.includes('already_member')) throw new Error('Zaten bu ailenin üyesisin');
    if (lower.includes('not_authenticated')) throw new Error('Önce giriş yapmalısın');

    // Tanınmayan hata — ham mesajı göster, kod ile birlikte
    throw new Error(`Davet kodu kullanılamadı: ${raw} [code=${cleanCode}]`);
  }

  return data as string;
}
