import { useState } from 'react';
import { View, Text, Pressable, Alert, ScrollView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { useTheme } from '../../src/theme/ThemeProvider';
import { useT } from '../../src/i18n/LanguageProvider';
import { useAppStore } from '../../src/store/useAppStore';
import { updateChild } from '../../src/lib/queries';
import { Header } from '../../src/components/Header';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { PlayfulBackground } from '../../src/components/PlayfulBackground';

export default function EditChild() {
  const { colors, spacing, radius, mode, setGender: setThemeGender } = useTheme();
  const t = useT();
  const router = useRouter();
  const qc = useQueryClient();
  const child = useAppStore((s) => s.activeChild);
  const setActiveChild = useAppStore((s) => s.setActiveChild);

  const [name, setName] = useState(child?.name ?? '');
  const [birthdate, setBirthdate] = useState(child ? new Date(child.birthdate) : new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [gender, setGender] = useState<'boy' | 'girl'>(child?.gender ?? 'boy');
  const [saving, setSaving] = useState(false);

  if (!child) return null;

  const save = async () => {
    if (!name.trim()) return Alert.alert(t('editChild.missing'), t('editChild.missingBody'));
    setSaving(true);
    try {
      const updated = await updateChild({
        childId: child.id,
        name: name.trim(),
        birthdate: birthdate.toISOString().slice(0, 10),
        gender,
      });
      setActiveChild({ ...child, ...updated } as any);
      setThemeGender(gender);
      qc.invalidateQueries({ queryKey: ['memories', child.id] });
      router.back();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PlayfulBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <Header title={t('editChild.title')} back />

        <ScrollView contentContainerStyle={{ padding: spacing.xl }}>
          <Input label={t('editChild.name')} value={name} onChangeText={setName} placeholder={t('editChild.namePh')} />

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
                themeVariant={mode === 'night' ? 'dark' : 'light'}
                textColor={mode === 'night' ? '#F1F5F9' : undefined}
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

          <Button title={t('editChild.saveBtn')} onPress={save} loading={saving} style={{ marginTop: spacing.xl }} />
          <Button title={t('editChild.cancelBtn')} variant="ghost" onPress={() => router.back()} />
        </ScrollView>
      </SafeAreaView>
    </PlayfulBackground>
  );
}
