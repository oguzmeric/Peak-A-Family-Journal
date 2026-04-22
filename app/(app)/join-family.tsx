import { useState } from 'react';
import { View, Text, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { useTheme } from '../../src/theme/ThemeProvider';
import { useT } from '../../src/i18n/LanguageProvider';
import { useAppStore } from '../../src/store/useAppStore';
import { joinFamilyByCode, fetchUserFirstChild } from '../../src/lib/queries';
import { Header } from '../../src/components/Header';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { PlayfulBackground } from '../../src/components/PlayfulBackground';

export default function JoinFamily() {
  const { colors, spacing, radius, typography, shadow, setGender: setThemeGender } = useTheme();
  const t = useT();
  const router = useRouter();
  const qc = useQueryClient();
  const session = useAppStore((s) => s.session);
  const setActiveChild = useAppStore((s) => s.setActiveChild);

  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);

  const join = async () => {
    if (!session) return;
    if (!inviteCode.trim()) return Alert.alert(t('onboarding.inviteRequired'));
    setLoading(true);
    try {
      await joinFamilyByCode({ code: inviteCode.trim(), userId: session.user.id });
      const child = await fetchUserFirstChild(session.user.id);
      if (child) {
        setActiveChild(child);
        setThemeGender(child.gender);
      }
      await qc.invalidateQueries();
      Alert.alert('✨', t('joinFamily.successBody'), [
        { text: 'OK', onPress: () => router.replace('/(app)' as any) },
      ]);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PlayfulBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <Header title={t('joinFamily.title')} subtitle={t('joinFamily.subtitle')} back />

        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={{ padding: spacing.xl }} keyboardShouldPersistTaps="handled">
            <View
              style={{
                backgroundColor: colors.surface,
                borderRadius: radius.lg,
                padding: spacing.lg,
                marginBottom: spacing.lg,
                ...shadow.sm,
                shadowColor: colors.shadow,
                shadowOpacity: 0.08,
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.md,
              }}
            >
              <Text style={{ fontSize: 32 }}>💌</Text>
              <View style={{ flex: 1 }}>
                <Text style={[typography.h3, { color: colors.text }]}>{t('joinFamily.infoTitle')}</Text>
                <Text style={{ color: colors.textMuted, fontSize: 13, marginTop: 2, lineHeight: 18 }}>
                  {t('joinFamily.infoBody')}
                </Text>
              </View>
            </View>

            <Input
              label={t('onboarding.inviteCode')}
              placeholder="ABC123"
              autoCapitalize="characters"
              value={inviteCode}
              onChangeText={setInviteCode}
              hint={t('onboarding.inviteCodeHint')}
            />

            <Button title={loading ? t('onboarding.joining') : t('onboarding.joinFamily')} onPress={join} loading={loading} style={{ marginTop: spacing.md }} />
            <Button title={t('editChild.cancelBtn')} variant="ghost" onPress={() => router.back()} />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </PlayfulBackground>
  );
}
