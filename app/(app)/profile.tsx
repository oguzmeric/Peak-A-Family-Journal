import { useMemo } from 'react';
import { View, Text, Alert, Pressable, ScrollView, StyleSheet, Switch, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTheme } from '../../src/theme/ThemeProvider';
import { useLang, useT } from '../../src/i18n/LanguageProvider';
import { useAppStore } from '../../src/store/useAppStore';
import { supabase } from '../../src/lib/supabase';
import { fetchMemories, fetchFamilyMembers } from '../../src/lib/queries';
import { Header } from '../../src/components/Header';
import { Button } from '../../src/components/Button';
import { HeroCard } from '../../src/components/HeroCard';
import { PlayfulBackground } from '../../src/components/PlayfulBackground';
import { ageAt } from '../../src/lib/age';

export default function Profile() {
  const { colors, spacing, radius, typography, shadow, mode, toggleMode } = useTheme();
  const { lang, setLang } = useLang();
  const t = useT();
  const router = useRouter();
  const session = useAppStore((s) => s.session);
  const child = useAppStore((s) => s.activeChild);

  const ROLE_LABEL: Record<string, string> = {
    admin: t('profile.admin'),
    contributor: t('profile.contributor'),
    viewer: t('profile.viewer'),
  };

  const { data: memories } = useQuery({
    queryKey: ['memories', child?.id],
    queryFn: () => fetchMemories(child!.id),
    enabled: !!child,
  });

  const { data: members } = useQuery({
    queryKey: ['family-members', child?.family_id],
    queryFn: () => fetchFamilyMembers(child!.family_id),
    enabled: !!child,
  });

  const stats = useMemo(() => {
    const total = memories?.length ?? 0;
    const photos = memories?.reduce((a, m) => a + m.photos.length, 0) ?? 0;
    const days = child ? Math.floor((Date.now() - new Date(child.birthdate).getTime()) / (1000 * 60 * 60 * 24)) : 0;
    return { total, photos, days };
  }, [memories, child]);

  const signOut = () =>
    Alert.alert(t('profile.signOutConfirm'), t('profile.signOutConfirmBody'), [
      { text: t('profile.cancel'), style: 'cancel' },
      { text: t('profile.confirm'), style: 'destructive', onPress: () => supabase.auth.signOut() },
    ]);

  const PRIVACY_URL = 'https://oguzmeric.github.io/peak-legal/privacy';
  const TERMS_URL = 'https://oguzmeric.github.io/peak-legal/terms';

  const deleteAccount = () =>
    Alert.alert(t('profile.deleteAccountConfirm'), t('profile.deleteAccountConfirmBody'), [
      { text: t('profile.cancel'), style: 'cancel' },
      {
        text: t('profile.deleteAccountConfirmBtn'),
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.rpc('delete_account');
          if (error) return Alert.alert(t('profile.deleteAccountFailed'), error.message);
          Alert.alert(t('profile.deleted'), t('profile.deletedBody'));
          await supabase.auth.signOut();
        },
      },
    ]);

  return (
    <PlayfulBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <Header title={t('profile.title')} back />

        <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: 60 }}>
          {child && (
            <HeroCard style={{ marginBottom: spacing.lg }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: '700', letterSpacing: 1 }}>{t('profile.myChild')}</Text>
                  <Text style={{ color: '#fff', fontSize: 28, fontWeight: '800', marginTop: 4 }}>{child.name}</Text>
                  <Text style={{ color: mode === 'night' ? '#ffffff' : 'rgba(255,255,255,0.9)', marginTop: 4, fontWeight: mode === 'night' ? '700' : '500' }}>
                    {new Date(child.birthdate).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US')} · {ageAt(child.birthdate, new Date(), lang)}
                  </Text>
                </View>
                <Pressable
                  onPress={() => router.push('/(app)/edit-child' as any)}
                  style={{ backgroundColor: 'rgba(255,255,255,0.25)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 }}
                >
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>{t('profile.edit')}</Text>
                </Pressable>
              </View>
            </HeroCard>
          )}

          <View style={{ flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg }}>
            <StatCard label={t('profile.statMemory')} value={stats.total} emoji="📖" colors={colors} radius={radius} shadow={shadow} />
            <StatCard label={t('profile.statPhoto')} value={stats.photos} emoji="📸" colors={colors} radius={radius} shadow={shadow} />
            <StatCard label={t('profile.statDay')} value={stats.days} emoji="✨" colors={colors} radius={radius} shadow={shadow} />
          </View>

          <SectionCard title={t('profile.account')} colors={colors} radius={radius} shadow={shadow} spacing={spacing}>
            <Row label={t('profile.email')} value={session?.user.email ?? ''} colors={colors} />
            <Row label={t('profile.user')} value={session?.user.user_metadata?.name ?? '—'} colors={colors} />
          </SectionCard>

          <SectionCard title={t('profile.members', { n: members?.length ?? 0 } as any).replace('{n}', String(members?.length ?? 0))} colors={colors} radius={radius} shadow={shadow} spacing={spacing}>
            {(members ?? []).map((m, i) => {
              const u = m.user ?? { id: `unknown-${i}`, name: null, email: null };
              const display = u.name ?? u.email ?? '—';
              const initial = (u.name ?? u.email ?? '?').charAt(0).toUpperCase();
              return (
                <View
                  key={u.id}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingVertical: 10,
                    borderTopWidth: i === 0 ? 0 : StyleSheet.hairlineWidth,
                    borderColor: colors.borderSoft,
                  }}
                >
                  <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <Text style={{ color: colors.primaryDark, fontWeight: '800' }}>{initial}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontWeight: '700', fontSize: 14 }}>{display}</Text>
                    {u.email ? (
                      <Text style={{ color: colors.textSubtle, fontSize: 12 }}>{u.email}</Text>
                    ) : null}
                  </View>
                  <View style={{ backgroundColor: colors.surfaceAlt, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 }}>
                    <Text style={{ color: colors.primaryDark, fontSize: 11, fontWeight: '700' }}>{ROLE_LABEL[m.role]}</Text>
                  </View>
                </View>
              );
            })}
            <Pressable
              onPress={() => router.push('/(app)/family' as any)}
              style={{ marginTop: 8, alignItems: 'center', paddingVertical: 10, borderRadius: radius.sm, backgroundColor: colors.surfaceAlt }}
            >
              <Text style={{ color: colors.primary, fontWeight: '700' }}>{t('profile.inviteMember')}</Text>
            </Pressable>
            <Pressable
              onPress={() => router.push('/(app)/join-family' as any)}
              style={{ marginTop: 8, alignItems: 'center', paddingVertical: 10, borderRadius: radius.sm, backgroundColor: colors.surfaceAlt }}
            >
              <Text style={{ color: colors.primary, fontWeight: '700' }}>{t('joinFamily.title')} ✉️</Text>
            </Pressable>
          </SectionCard>

          <SectionCard title={t('profile.appearance')} colors={colors} radius={radius} shadow={shadow} spacing={spacing}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 6 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontSize: 15, fontWeight: '600' }}>
                  {mode === 'night' ? t('profile.nightMode') : t('profile.dayMode')}
                </Text>
                <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 2 }}>
                  {mode === 'night' ? t('profile.nightModeSub') : t('profile.dayModeSub')}
                </Text>
              </View>
              <Switch
                value={mode === 'night'}
                onValueChange={toggleMode}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#fff"
              />
            </View>
          </SectionCard>

          <SectionCard title={t('profile.language')} colors={colors} radius={radius} shadow={shadow} spacing={spacing}>
            <View style={{ flexDirection: 'row', gap: spacing.sm, paddingTop: 4 }}>
              {(['tr', 'en'] as const).map((l) => (
                <Pressable
                  key={l}
                  onPress={() => setLang(l)}
                  style={{
                    flex: 1,
                    paddingVertical: 12,
                    borderRadius: radius.md,
                    borderWidth: 2,
                    borderColor: lang === l ? colors.primary : colors.border,
                    backgroundColor: lang === l ? colors.primarySoft : colors.surface,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ fontSize: 22, marginBottom: 4 }}>{l === 'tr' ? '🇹🇷' : '🇬🇧'}</Text>
                  <Text style={{ color: lang === l ? colors.primaryDark : colors.text, fontWeight: '700', fontSize: 13 }}>
                    {l === 'tr' ? 'Türkçe' : 'English'}
                  </Text>
                </Pressable>
              ))}
            </View>
          </SectionCard>

          <SectionCard title={t('profile.legal')} colors={colors} radius={radius} shadow={shadow} spacing={spacing}>
            <Pressable onPress={() => Linking.openURL(PRIVACY_URL)} style={{ paddingVertical: 10 }}>
              <Text style={{ color: colors.primary, fontWeight: '600' }}>{t('profile.privacy')} ›</Text>
            </Pressable>
            <Pressable onPress={() => Linking.openURL(TERMS_URL)} style={{ paddingVertical: 10, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.borderSoft }}>
              <Text style={{ color: colors.primary, fontWeight: '600' }}>{t('profile.terms')} ›</Text>
            </Pressable>
          </SectionCard>

          <SectionCard title={t('profile.app')} colors={colors} radius={radius} shadow={shadow} spacing={spacing}>
            <Row label={t('profile.version')} value="1.0.0" colors={colors} />
          </SectionCard>

          <Button title={t('profile.signOut')} variant="secondary" onPress={signOut} style={{ marginTop: spacing.md }} />

          <View style={{ marginTop: spacing.xxl }}>
            <Text style={{ color: colors.textMuted, fontSize: 12, fontWeight: '700', letterSpacing: 0.8, marginBottom: 8 }}>
              {t('profile.dangerZone')}
            </Text>
            <Text style={{ color: colors.textSubtle, fontSize: 12, marginBottom: 10 }}>
              {t('profile.deleteAccountWarn')}
            </Text>
            <Button title={t('profile.deleteAccount')} variant="danger" onPress={deleteAccount} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </PlayfulBackground>
  );
}

function StatCard({ label, value, emoji, colors, radius, shadow }: any) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.surface, borderRadius: radius.lg, padding: 14, alignItems: 'center', ...shadow.sm, shadowColor: colors.shadow, shadowOpacity: 0.08 }}>
      <Text style={{ fontSize: 22 }}>{emoji}</Text>
      <Text style={{ color: colors.primaryDark, fontWeight: '800', fontSize: 22, marginTop: 2 }}>{value}</Text>
      <Text style={{ color: colors.textMuted, fontSize: 11, fontWeight: '700', letterSpacing: 0.3, marginTop: 2 }}>{label}</Text>
    </View>
  );
}

function SectionCard({ title, children, colors, radius, shadow, spacing }: any) {
  return (
    <View style={{ backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.lg, ...shadow.sm, shadowColor: colors.shadow, shadowOpacity: 0.08 }}>
      <Text style={{ color: colors.textMuted, fontSize: 12, fontWeight: '700', letterSpacing: 0.8, marginBottom: 10 }}>{title}</Text>
      {children}
    </View>
  );
}

function Row({ label, value, colors }: any) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 }}>
      <Text style={{ color: colors.textMuted, fontSize: 14 }}>{label}</Text>
      <Text style={{ color: colors.text, fontSize: 14, fontWeight: '600', maxWidth: '60%' }} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}
