import { useState } from 'react';
import { View, Text, Alert, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/theme/ThemeProvider';
import { useT } from '../../src/i18n/LanguageProvider';
import { useAppStore } from '../../src/store/useAppStore';
import { createInvitation } from '../../src/lib/queries';
import { Header } from '../../src/components/Header';
import { Button } from '../../src/components/Button';
import { HeroCard } from '../../src/components/HeroCard';
import { PlayfulBackground } from '../../src/components/PlayfulBackground';

export default function Family() {
  const { colors, spacing, radius, typography, shadow } = useTheme();
  const t = useT();
  const session = useAppStore((s) => s.session);
  const child = useAppStore((s) => s.activeChild);
  const [code, setCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    if (!session || !child) return;
    setLoading(true);
    try {
      const invite = await createInvitation({ familyId: child.family_id, userId: session.user.id });
      setCode(invite.code);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  const share = async () => {
    if (!code) return;
    const message = t('family.shareMessage' as any)
      .replace('{name}', child?.name ?? '')
      .replace('{code}', code);
    await Share.share({ message });
  };

  return (
    <PlayfulBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <Header title={t('family.title')} subtitle={t('family.subtitle')} back />

        <View style={{ padding: spacing.xl }}>
          {code ? (
            <HeroCard>
              <View style={{ alignItems: 'center' }}>
                <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: '700', letterSpacing: 1 }}>{t('family.inviteCode')}</Text>
                <Text style={{ color: '#fff', fontSize: 44, fontWeight: '800', letterSpacing: 8, marginVertical: spacing.md }}>
                  {code}
                </Text>
                <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, textAlign: 'center' }}>
                  {t('family.inviteValid')}
                </Text>
                <View style={{ width: '100%', marginTop: spacing.lg }}>
                  <Button title={t('family.share')} icon="📤" onPress={share} variant="secondary" style={{ backgroundColor: '#fff', borderColor: '#fff' }} />
                </View>
              </View>
            </HeroCard>
          ) : (
            <View style={{ backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.xl, alignItems: 'center', ...shadow.md, shadowColor: colors.shadow, shadowOpacity: 0.12 }}>
              <Text style={{ fontSize: 56, marginBottom: spacing.md }}>👨‍👩‍👧</Text>
              <Text style={[typography.h3, { color: colors.text, marginBottom: 6 }]}>{t('family.inviteTitle')}</Text>
              <Text style={{ color: colors.textMuted, textAlign: 'center', marginBottom: spacing.lg }}>
                {t('family.inviteBody')}
              </Text>
              <View style={{ width: '100%' }}>
                <Button title={loading ? t('family.generating') : t('family.generate')} onPress={generate} loading={loading} />
              </View>
            </View>
          )}
        </View>
      </SafeAreaView>
    </PlayfulBackground>
  );
}
