import { useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { supabase } from '../src/lib/supabase';
import { useTheme } from '../src/theme/ThemeProvider';
import { useT } from '../src/i18n/LanguageProvider';

export default function AuthCallback() {
  const { colors, spacing } = useTheme();
  const t = useT();
  const router = useRouter();
  const params = useLocalSearchParams<{ access_token?: string; refresh_token?: string; error_description?: string }>();

  useEffect(() => {
    (async () => {
      try {
        if (params.access_token && params.refresh_token) {
          await supabase.auth.setSession({
            access_token: String(params.access_token),
            refresh_token: String(params.refresh_token),
          });
        }
      } catch (e) {}
      setTimeout(() => router.replace('/'), 600);
    })();
  }, [params.access_token, params.refresh_token, router]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', padding: spacing.xl }}>
      <Text style={{ fontSize: 48, marginBottom: 12 }}>✨</Text>
      <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800', marginBottom: 8 }}>
        {params.error_description ? 'Hata / Error' : t('auth.confirmed')}
      </Text>
      <Text style={{ color: colors.textMuted, textAlign: 'center' }}>
        {params.error_description ? String(params.error_description) : t('auth.confirming')}
      </Text>
      <ActivityIndicator color={colors.primary} style={{ marginTop: 20 }} />
    </SafeAreaView>
  );
}
