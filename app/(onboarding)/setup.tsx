import { useState } from 'react';
import { View, Text, Pressable, Alert, ScrollView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/theme/ThemeProvider';
import { useT } from '../../src/i18n/LanguageProvider';
import { useAppStore } from '../../src/store/useAppStore';
import { createFamilyWithChild, joinFamilyByCode, fetchUserFirstChild } from '../../src/lib/queries';
import { supabase } from '../../src/lib/supabase';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { PlayfulBackground } from '../../src/components/PlayfulBackground';

export default function Setup() {
  const { colors, spacing, radius, typography, shadow, mode: themeMode, setGender: setThemeGender } = useTheme();
  const t = useT();
  const router = useRouter();
  const session = useAppStore((s) => s.session);
  const setActiveChild = useAppStore((s) => s.setActiveChild);

  const [mode, setMode] = useState<'create' | 'join'>('create');
  const [familyName, setFamilyName] = useState('');
  const [childName, setChildName] = useState('');
  const [birthdate, setBirthdate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [gender, setGender] = useState<'boy' | 'girl'>('boy');
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);

  const userId = session?.user.id;

  const handleCreate = async () => {
    if (!userId) return;
    if (!familyName.trim() || !childName.trim()) return Alert.alert(t('onboarding.missingInfo'), t('onboarding.missingInfoMsg'));
    setLoading(true);
    try {
      const child = await createFamilyWithChild({
        userId,
        familyName: familyName.trim(),
        childName: childName.trim(),
        birthdate: birthdate.toISOString().slice(0, 10),
        gender,
      });
      setActiveChild(child);
      setThemeGender(child.gender);
      router.replace('/(app)');
    } catch (e: any) {
      Alert.alert(t('onboarding.error'), e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!userId) return;
    if (!inviteCode.trim()) return Alert.alert(t('onboarding.inviteRequired'));
    setLoading(true);
    try {
      await joinFamilyByCode({ code: inviteCode.trim(), userId });
      const child = await fetchUserFirstChild(userId);
      if (child) {
        setActiveChild(child);
        setThemeGender(child.gender);
      }
      router.replace('/(app)');
    } catch (e: any) {
      Alert.alert(t('onboarding.error'), e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PlayfulBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['bottom']}>
        <LinearGradient
          colors={colors.primaryGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ paddingTop: 72, paddingBottom: 36, paddingHorizontal: spacing.xl, borderBottomLeftRadius: 40, borderBottomRightRadius: 40, ...shadow.lg, shadowColor: colors.shadow }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontSize: 44, marginBottom: 6 }}>🎈</Text>
            <Pressable onPress={() => supabase.auth.signOut()} hitSlop={10}>
              <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: '700' }}>
                ⏻ {t('profile.signOut')}
              </Text>
            </Pressable>
          </View>
          <Text style={[typography.h1, { color: '#fff' }]}>{t('onboarding.letsStart')}</Text>
          <Text style={{ color: 'rgba(255,255,255,0.9)', marginTop: 4, fontSize: 15 }}>
            {t('onboarding.letsStartSub')}
          </Text>
        </LinearGradient>

        <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: 48 }}>
          <View style={{ flexDirection: 'row', backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: 4, marginBottom: spacing.xl }}>
            {(['create', 'join'] as const).map((m) => (
              <Pressable
                key={m}
                onPress={() => setMode(m)}
                style={{
                  flex: 1,
                  paddingVertical: 12,
                  borderRadius: radius.sm,
                  alignItems: 'center',
                  backgroundColor: mode === m ? colors.surface : 'transparent',
                  ...(mode === m ? shadow.sm : {}),
                }}
              >
                <Text style={{ color: mode === m ? colors.primary : colors.textMuted, fontWeight: '700' }}>
                  {m === 'create' ? t('onboarding.newFamily') : t('onboarding.joinInvite')}
                </Text>
              </Pressable>
            ))}
          </View>

          {mode === 'create' ? (
            <>
              <Input label={t('onboarding.familyName')} placeholder={t('onboarding.familyNamePh')} value={familyName} onChangeText={setFamilyName} />
              <Input label={t('onboarding.childName')} placeholder={t('onboarding.childNamePh')} value={childName} onChangeText={setChildName} />

              <Text style={{ color: colors.textMuted, fontSize: 13, fontWeight: '600', marginBottom: 8, letterSpacing: 0.3 }}>{t('onboarding.birthdate').toUpperCase()}</Text>
              {Platform.OS === 'android' ? (
                <Pressable
                  onPress={() => setShowPicker(true)}
                  style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 16, paddingVertical: 16 }}
                >
                  <Text style={{ color: colors.text, fontSize: 16 }}>{birthdate.toLocaleDateString('tr-TR')}</Text>
                </Pressable>
              ) : (
                <View style={{ backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' }}>
                  <DateTimePicker
                    value={birthdate}
                    mode="date"
                    maximumDate={new Date()}
                    display="spinner"
                    themeVariant={themeMode === 'night' ? 'dark' : 'light'}
                    textColor={themeMode === 'night' ? '#F1F5F9' : undefined}
                    onChange={(_e, d) => d && setBirthdate(d)}
                  />
                </View>
              )}
              {showPicker && Platform.OS === 'android' && (
                <DateTimePicker value={birthdate} mode="date" maximumDate={new Date()} onChange={(_e, d) => { setShowPicker(false); if (d) setBirthdate(d); }} />
              )}

              <Text style={{ color: colors.textMuted, fontSize: 13, fontWeight: '600', marginTop: spacing.lg, marginBottom: 8, letterSpacing: 0.3 }}>{t('onboarding.gender').toUpperCase()}</Text>
              <View style={{ flexDirection: 'row', gap: spacing.md }}>
                {([
                  { k: 'boy', label: t('onboarding.boy'), emoji: '👦', color: '#3B82F6', soft: '#DBEAFE' },
                  { k: 'girl', label: t('onboarding.girl'), emoji: '👧', color: '#EC4899', soft: '#FCE7F3' },
                ] as const).map((g) => (
                  <Pressable
                    key={g.k}
                    onPress={() => { setGender(g.k); setThemeGender(g.k); }}
                    style={{
                      flex: 1,
                      padding: spacing.lg,
                      borderRadius: radius.md,
                      borderWidth: 2,
                      borderColor: gender === g.k ? g.color : colors.border,
                      backgroundColor: gender === g.k ? g.soft : colors.surface,
                      alignItems: 'center',
                    }}
                  >
                    <Text style={{ fontSize: 40, marginBottom: 4 }}>{g.emoji}</Text>
                    <Text style={{ color: gender === g.k ? g.color : colors.text, fontWeight: '700', fontSize: 15 }}>{g.label}</Text>
                  </Pressable>
                ))}
              </View>

              <Button title={loading ? t('onboarding.creating') : t('onboarding.createFamily')} onPress={handleCreate} loading={loading} style={{ marginTop: spacing.xl }} />
            </>
          ) : (
            <>
              <Input
                label={t('onboarding.inviteCode')}
                placeholder="ABC123"
                autoCapitalize="characters"
                value={inviteCode}
                onChangeText={setInviteCode}
                hint={t('onboarding.inviteCodeHint')}
              />
              <Button title={loading ? t('onboarding.joining') : t('onboarding.joinFamily')} onPress={handleJoin} loading={loading} style={{ marginTop: spacing.md }} />
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </PlayfulBackground>
  );
}
