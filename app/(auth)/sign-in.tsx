import { useEffect, useRef, useState } from 'react';
import { View, Alert, KeyboardAvoidingView, Platform, ScrollView, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { supabase } from '../../src/lib/supabase';
import { useTheme } from '../../src/theme/ThemeProvider';
import { useT } from '../../src/i18n/LanguageProvider';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { PlayfulBackground } from '../../src/components/PlayfulBackground';
import { PeakLogo } from '../../src/components/PeakLogo';

export default function SignIn() {
  const { colors, spacing, typography, shadow } = useTheme();
  const t = useT();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.88)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleY = useRef(new Animated.Value(16)).current;
  const subOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(logoOpacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.spring(logoScale, { toValue: 1, friction: 7, tension: 50, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(titleOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(titleY, { toValue: 0, duration: 500, useNativeDriver: true }),
      ]),
      Animated.timing(subOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  const signIn = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) Alert.alert(t('auth.signInFailed'), error.message);
  };

  return (
    <PlayfulBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['bottom']}>
        <LinearGradient
          colors={colors.primaryGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ paddingTop: 80, paddingBottom: 56, paddingHorizontal: spacing.xl, borderBottomLeftRadius: 40, borderBottomRightRadius: 40, ...shadow.lg, shadowColor: colors.shadow }}
        >
          <View style={{ alignItems: 'center' }}>
            <Animated.View style={{ marginBottom: 12, opacity: logoOpacity, transform: [{ scale: logoScale }] }}>
              <PeakLogo size={130} tone="light" />
            </Animated.View>
            <Animated.Text style={[typography.display, { color: '#fff', opacity: titleOpacity, transform: [{ translateY: titleY }] }]}>
              {t('app.name')}
            </Animated.Text>
            <Animated.Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 15, marginTop: 6, opacity: subOpacity }}>
              {t('app.tagline')}
            </Animated.Text>
          </View>
        </LinearGradient>

        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={{ padding: spacing.xl, flexGrow: 1 }} keyboardShouldPersistTaps="handled">
            <Animated.Text style={[typography.h2, { color: colors.text, marginTop: spacing.xl, marginBottom: 4 }]}>
              {t('auth.welcomeBack')} 👋
            </Animated.Text>
            <Animated.Text style={{ color: colors.textMuted, marginBottom: spacing.xl }}>{t('auth.signInSubtitle')}</Animated.Text>

            <Input label={t('auth.email')} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} placeholder={t('auth.emailPh')} />
            <Input label={t('auth.password')} secureTextEntry value={password} onChangeText={setPassword} placeholder={t('auth.passwordPh')} />

            <Button title={loading ? t('auth.signingIn') : t('auth.signIn')} onPress={signIn} loading={loading} style={{ marginTop: spacing.md }} />
            <Button title={t('auth.noAccount')} variant="ghost" onPress={() => router.push('/(auth)/sign-up')} />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </PlayfulBackground>
  );
}
