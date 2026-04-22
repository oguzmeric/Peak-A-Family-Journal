import { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useTheme } from '../src/theme/ThemeProvider';
import { LanguageProvider } from '../src/i18n/LanguageProvider';
import { supabase } from '../src/lib/supabase';
import { useAppStore } from '../src/store/useAppStore';
import { fetchUserFirstChild } from '../src/lib/queries';
import SplashScreen from '../src/components/SplashScreen';

const queryClient = new QueryClient();

function ThemedStatusBar() {
  const { mode } = useTheme();
  return <StatusBar style={mode === 'night' ? 'light' : 'dark'} />;
}

function AuthGate({ children }: { children: React.ReactNode }) {
  const { setGender, mode } = useTheme();
  const session = useAppStore((s) => s.session);
  const setSession = useAppStore((s) => s.setSession);
  const activeChild = useAppStore((s) => s.activeChild);
  const setActiveChild = useAppStore((s) => s.setActiveChild);
  const segments = useSegments();
  const router = useRouter();
  const [authReady, setAuthReady] = useState(false);
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        // Verify user still exists in Supabase (handles deleted-user-stale-token)
        const { data: userRes, error } = await supabase.auth.getUser();
        if (error || !userRes?.user) {
          await supabase.auth.signOut();
          setSession(null);
          setAuthReady(true);
          return;
        }
      }
      setSession(data.session);
      setAuthReady(true);
    })();
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, [setSession]);

  useEffect(() => {
    if (!session) return setActiveChild(null);
    let cancelled = false;
    fetchUserFirstChild(session.user.id)
      .then((c) => {
        if (cancelled) return;
        setActiveChild(c);
        if (c) setGender(c.gender);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user.id]);

  useEffect(() => {
    if (!authReady || !splashDone) return;
    const group = segments[0] as string | undefined;
    const inAuth = group === '(auth)';
    const inOnboarding = group === '(onboarding)';
    const inApp = group === '(app)';

    if (!session) {
      if (!inAuth) router.replace('/(auth)/sign-in');
      return;
    }
    if (!activeChild) {
      if (!inOnboarding) router.replace('/(onboarding)/setup');
      return;
    }
    if (!inApp) router.replace('/(app)');
  }, [authReady, splashDone, session, activeChild, segments, router]);

  if (!splashDone) {
    return <SplashScreen onFinish={() => setSplashDone(true)} />;
  }
  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <LanguageProvider>
        <ThemeProvider>
          <AuthGate>
            <ThemedStatusBar />
            <Stack screenOptions={{ headerShown: false }} />
          </AuthGate>
        </ThemeProvider>
        </LanguageProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
