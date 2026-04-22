import { useState } from 'react';
import { View, Text, Pressable, Alert, ScrollView, Platform, StyleSheet, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '../../src/theme/ThemeProvider';
import { useT } from '../../src/i18n/LanguageProvider';
import { useAppStore } from '../../src/store/useAppStore';
import { supabase } from '../../src/lib/supabase';
import { compressAndUpload } from '../../src/lib/uploadPhoto';
import { Button } from '../../src/components/Button';

export default function AddMemory() {
  const { colors, spacing, radius, typography, shadow, mode } = useTheme();
  const t = useT();
  const router = useRouter();
  const session = useAppStore((s) => s.session);
  const child = useAppStore((s) => s.activeChild);

  const { defaultDate } = useLocalSearchParams<{ defaultDate?: string }>();
  const [photos, setPhotos] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [date, setDate] = useState(defaultDate ? new Date(defaultDate) : new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });

  const pickImages = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 1,
      selectionLimit: 10,
      exif: false,
    });
    if (!res.canceled) setPhotos([...photos, ...res.assets.map((a) => a.uri)]);
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return Alert.alert(t('add.cameraPerm'));
    const res = await ImagePicker.launchCameraAsync({ quality: 1, exif: false });
    if (!res.canceled) setPhotos([...photos, res.assets[0].uri]);
  };

  const save = async () => {
    if (!session || !child) return;
    if (photos.length === 0 && !note.trim())
      return Alert.alert(t('add.emptyTitle'), t('add.emptyBody'));
    setSaving(true);
    setProgress({ done: 0, total: photos.length });
    try {
      const { data: memory, error: mErr } = await supabase
        .from('memories')
        .insert({
          child_id: child.id,
          date: date.toISOString().slice(0, 10),
          note: note.trim() || null,
          created_by: session.user.id,
        })
        .select()
        .single();
      if (mErr) throw mErr;

      let completed = 0;
      await Promise.all(
        photos.map(async (uri) => {
          const { storage_path, thumb_path, width, height } = await compressAndUpload({
            uri,
            familyId: child.family_id,
            childId: child.id,
            memoryId: memory.id,
          });
          const { error: pErr } = await supabase
            .from('memory_photos')
            .insert({ memory_id: memory.id, storage_path, thumb_path, width, height });
          if (pErr) throw pErr;
          completed += 1;
          setProgress({ done: completed, total: photos.length });
        })
      );
      router.back();
    } catch (e: any) {
      Alert.alert(t('add.saveFailed'), e.message);
    } finally {
      setSaving(false);
      setProgress({ done: 0, total: 0 });
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <View style={{ flexDirection: 'row', padding: spacing.lg, alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.borderSoft }}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Text style={{ color: colors.textMuted, fontSize: 16 }}>{t('add.cancel')}</Text>
        </Pressable>
        <Text style={[typography.h3, { color: colors.text }]}>{t('add.newMemory')}</Text>
        <Pressable onPress={save} disabled={saving} hitSlop={10}>
          <Text style={{ color: colors.primary, fontSize: 16, fontWeight: '700', opacity: saving ? 0.5 : 1 }}>
            {saving
              ? progress.total > 0
                ? t('add.uploading', { done: progress.done, total: progress.total } as any).replace('{done}', String(progress.done)).replace('{total}', String(progress.total))
                : t('add.saving')
              : t('add.save')}
          </Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.xl }}>
        <Text style={styles.lbl(colors)}>{t('add.date')}</Text>
        {Platform.OS === 'android' ? (
          <Pressable
            onPress={() => setShowPicker(true)}
            style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 16, paddingVertical: 16 }}
          >
            <Text style={{ color: colors.text, fontSize: 16 }}>{date.toLocaleDateString('tr-TR')}</Text>
          </Pressable>
        ) : (
          <View style={{ backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, alignItems: 'flex-start', paddingHorizontal: 8 }}>
            <DateTimePicker
              value={date}
              mode="date"
              maximumDate={new Date()}
              themeVariant={mode === 'night' ? 'dark' : 'light'}
              textColor={mode === 'night' ? '#F1F5F9' : undefined}
              onChange={(_e, d) => d && setDate(d)}
            />
          </View>
        )}
        {showPicker && Platform.OS === 'android' && (
          <DateTimePicker value={date} mode="date" maximumDate={new Date()} onChange={(_e, d) => { setShowPicker(false); if (d) setDate(d); }} />
        )}

        <Text style={[styles.lbl(colors), { marginTop: spacing.lg }]}>{t('add.note')}</Text>
        <TextInput
          placeholder={t('add.notePh')}
          placeholderTextColor={colors.textSubtle}
          value={note}
          onChangeText={setNote}
          multiline
          style={{
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: radius.md,
            paddingHorizontal: 16,
            paddingVertical: 14,
            fontSize: 16,
            color: colors.text,
            minHeight: 110,
            textAlignVertical: 'top',
          }}
        />

        <Text style={[styles.lbl(colors), { marginTop: spacing.lg }]}>{t('add.photos')}</Text>
        {photos.length > 0 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md }}>
            {photos.map((uri, i) => (
              <View key={i} style={{ position: 'relative' }}>
                <Image source={{ uri }} style={{ width: 96, height: 96, borderRadius: radius.md }} />
                <Pressable
                  onPress={() => setPhotos(photos.filter((_, idx) => idx !== i))}
                  style={{ position: 'absolute', top: -6, right: -6, backgroundColor: colors.danger, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', ...shadow.sm }}
                >
                  <Text style={{ color: '#fff', fontWeight: '800', fontSize: 14, lineHeight: 16 }}>×</Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <Button title={t('add.gallery')} icon="🖼️" variant="secondary" onPress={pickImages} style={{ flex: 1 }} />
          <Button title={t('add.camera')} icon="📸" variant="secondary" onPress={takePhoto} style={{ flex: 1 }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = {
  lbl: (c: any) => ({ color: c.textMuted, fontSize: 13, fontWeight: '600' as const, marginBottom: 8, letterSpacing: 0.3 }),
};
