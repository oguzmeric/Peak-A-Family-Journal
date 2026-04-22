import { useState } from 'react';
import { View, Text, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { supabase } from '../../src/lib/supabase';
import { useTheme } from '../../src/theme/ThemeProvider';
import { useT } from '../../src/i18n/LanguageProvider';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { PlayfulBackground } from '../../src/components/PlayfulBackground';

export default function SignUp() {
  const { colors, spacing, typography, shadow } = useTheme();
  const t = useT();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const signUp = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name },
        emailRedirectTo: 'peak://auth-callback',
      },
    });
    setLoading(false);
    if (error) return Alert.alert(t('auth.signUpFailed'), error.message);
    Alert.alert(
      t('auth.welcome'),
      t('auth.confirmEmailBody'),
    );
    router.replace('/(auth)/sign-in');
  };

  return (
    <PlayfulBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['bottom']}>
        <LinearGradient
          colors={colors.primaryGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ paddingTop: 72, paddingBottom: 40, paddingHorizontal: spacing.xl, borderBottomLeftRadius: 40, borderBottomRightRadius: 40, ...shadow.lg, shadowColor: colors.shadow }}
        >
          <Text style={{ fontSize: 44, textAlign: 'center', marginBottom: 4 }}>✨</Text>
          <Text style={[typography.h1, { color: '#fff', textAlign: 'center' }]}>{t('auth.createAccount')}</Text>
          <Text style={{ color: 'rgba(255,255,255,0.9)', textAlign: 'center', marginTop: 4 }}>{t('auth.signUpSubtitle')}</Text>
        </LinearGradient>

        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={{ padding: spacing.xl }} keyboardShouldPersistTaps="handled">
            <View style={{ marginTop: spacing.xl }}>
              <Input label={t('auth.yourName')} value={name} onChangeText={setName} placeholder={t('auth.yourNamePh')} />
              <Input label={t('auth.email')} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} placeholder={t('auth.emailPh')} />
              <Input label={t('auth.password')} secureTextEntry value={password} onChangeText={setPassword} placeholder={t('auth.passwordMin')} />

              <Button title={loading ? t('auth.signingUp') : t('auth.signUp')} onPress={signUp} loading={loading} style={{ marginTop: spacing.md }} />
              <Button title={t('auth.backToSignIn')} variant="ghost" onPress={() => router.back()} />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </PlayfulBackground>
  );
}
