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
  const code = Math.random().toString(36).slice(2, 8).toUpperCase();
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
  const { data: invite, error } = await supabase
    .from('invitations')
    .select('*')
    .eq('code', params.code.toUpperCase())
    .is('used_by', null)
    .single();
  if (error || !invite) throw new Error('Geçersiz veya kullanılmış davet kodu');
  if (invite.expires_at && new Date(invite.expires_at) < new Date())
    throw new Error('Davet kodu süresi dolmuş');

  const { error: mErr } = await supabase
    .from('family_members')
    .insert({ family_id: invite.family_id, user_id: params.userId, role: invite.role });
  if (mErr) throw mErr;

  await supabase
    .from('invitations')
    .update({ used_by: params.userId, used_at: new Date().toISOString() })
    .eq('id', invite.id);

  return invite.family_id as string;
}
