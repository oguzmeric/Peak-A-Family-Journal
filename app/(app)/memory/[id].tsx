import { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, useWindowDimensions, Alert, FlatList, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system/legacy';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { useLang, useT } from '../../../src/i18n/LanguageProvider';
import { useAppStore } from '../../../src/store/useAppStore';
import { supabase } from '../../../src/lib/supabase';
import { fetchMemories, MemoryWithPhotos, MemoryPhoto } from '../../../src/lib/queries';
import { ageAt, dayLabel } from '../../../src/lib/age';

type Item = {
  memory: MemoryWithPhotos;
  photo: MemoryPhoto | null;
  indexInMemory: number;
  totalInMemory: number;
};

export default function MemoryDetail() {
  const { id, index: indexParam } = useLocalSearchParams<{ id: string; index?: string }>();
  const startIndex = indexParam ? parseInt(indexParam, 10) : 0;
  const { colors, spacing, shadow } = useTheme();
  const { lang } = useLang();
  const t = useT();
  const router = useRouter();
  const qc = useQueryClient();
  const child = useAppStore((s) => s.activeChild);
  const session = useAppStore((s) => s.session);
  const { width, height } = useWindowDimensions();

  const listRef = useRef<FlatList<Item>>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [saving, setSaving] = useState(false);

  const { data: memories } = useQuery({
    queryKey: ['memories', child?.id],
    queryFn: () => fetchMemories(child!.id),
    enabled: !!child,
  });

  const items: Item[] = useMemo(() => {
    if (!memories) return [];
    const out: Item[] = [];
    memories.forEach((m) => {
      if (m.photos.length === 0) {
        out.push({ memory: m, photo: null, indexInMemory: 0, totalInMemory: 0 });
      } else {
        m.photos.forEach((p, i) => {
          out.push({ memory: m, photo: p, indexInMemory: i, totalInMemory: m.photos.length });
        });
      }
    });
    return out;
  }, [memories]);

  const initialIndex = useMemo(() => {
    const i = items.findIndex((it) => it.memory.id === id && it.indexInMemory === startIndex);
    if (i >= 0) return i;
    const j = items.findIndex((it) => it.memory.id === id);
    return j < 0 ? 0 : j;
  }, [items, id, startIndex]);

  useEffect(() => {
    if (items.length > 0 && initialIndex >= 0) {
      setActiveIdx(initialIndex);
      requestAnimationFrame(() => {
        listRef.current?.scrollToOffset({ offset: initialIndex * width, animated: false });
      });
    }
  }, [items.length, initialIndex, width]);

  if (!child || items.length === 0) return null;

  const current = items[activeIdx] ?? items[0];
  const memory = current.memory;
  const isOwner = memory.created_by === session?.user.id;
  const prenatal = new Date(memory.date) < new Date(child.birthdate);

  const remove = () =>
    Alert.alert(t('memoryDetail.deleteConfirm'), t('memoryDetail.deleteConfirmBody'), [
      { text: t('memoryDetail.cancel'), style: 'cancel' },
      {
        text: t('memoryDetail.delete'),
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.from('memories').delete().eq('id', memory.id);
          if (error) return Alert.alert('Hata', error.message);
          await qc.invalidateQueries({ queryKey: ['memories', child.id] });
          router.back();
        },
      },
    ]);

  const save = async () => {
    if (!current.photo?.signed_url) return;
    setSaving(true);
    try {
      const perm = await MediaLibrary.requestPermissionsAsync();
      if (!perm.granted) {
        setSaving(false);
        return Alert.alert(t('memoryDetail.saveNotAllowed'), t('memoryDetail.saveNotAllowedBody'));
      }
      const target = `${FileSystem.cacheDirectory}peak-${Date.now()}.jpg`;
      const { uri } = await FileSystem.downloadAsync(current.photo.signed_url, target);
      await MediaLibrary.saveToLibraryAsync(uri);
      Alert.alert(t('memoryDetail.saved'), t('memoryDetail.savedBody'));
    } catch (e: any) {
      Alert.alert(t('memoryDetail.saveFailed'), e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#0A0A0A' }}>
      <FlatList
        ref={listRef}
        data={items}
        keyExtractor={(it, i) => `${it.memory.id}-${it.photo?.id ?? 'none'}-${i}`}
        horizontal
        pagingEnabled
        initialScrollIndex={initialIndex}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const i = Math.round(e.nativeEvent.contentOffset.x / width);
          setActiveIdx(i);
        }}
        renderItem={({ item: it }) => (
          <View style={{ width, height, alignItems: 'center', justifyContent: 'center' }}>
            {it.photo ? (
              <Image
                source={{ uri: it.photo.signed_url }}
                placeholder={it.photo.thumb_url ? { uri: it.photo.thumb_url } : undefined}
                style={{ width, height }}
                contentFit="contain"
                transition={200}
                cachePolicy="memory-disk"
                allowDownscaling={false}
                priority="high"
              />
            ) : (
              <View style={{ alignItems: 'center' }}>
                <Text style={{ fontSize: 72 }}>📝</Text>
                <Text style={{ color: '#9CA3AF', marginTop: 10, fontSize: 14 }}>{t('memoryDetail.noPhoto')}</Text>
              </View>
            )}
          </View>
        )}
      />

      <LinearGradient
        colors={['rgba(0,0,0,0.55)', 'rgba(0,0,0,0)']}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 140 }}
        pointerEvents="none"
      />
      <SafeAreaView edges={['top']} style={{ position: 'absolute', top: 0, left: 0, right: 0 }} pointerEvents="box-none">
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.lg }}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={10}
            style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ color: '#fff', fontSize: 22, fontWeight: '600', lineHeight: 24 }}>‹</Text>
          </Pressable>

          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: '700', letterSpacing: 0.5 }}>
              {activeIdx + 1} / {items.length}
            </Text>
          </View>

          <View style={{ flexDirection: 'row', gap: 8 }}>
            {current.photo && (
              <Pressable
                onPress={save}
                disabled={saving}
                hitSlop={10}
                style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', opacity: saving ? 0.5 : 1 }}
              >
                <Text style={{ fontSize: 18 }}>⬇️</Text>
              </Pressable>
            )}
            {isOwner && (
              <Pressable
                onPress={remove}
                hitSlop={10}
                style={{ paddingHorizontal: 14, height: 42, borderRadius: 21, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center' }}
              >
                <Text style={{ color: '#FCA5A5', fontWeight: '700', fontSize: 13 }}>Sil</Text>
              </Pressable>
            )}
          </View>
        </View>
      </SafeAreaView>

      <LinearGradient
        colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.9)']}
        style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}
        pointerEvents="box-none"
      >
        <SafeAreaView edges={['bottom']}>
          <View style={{ paddingHorizontal: spacing.xl, paddingTop: 70, paddingBottom: spacing.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <View
                style={{
                  backgroundColor: prenatal ? 'rgba(251,191,36,0.25)' : 'rgba(255,255,255,0.18)',
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderRadius: 999,
                  borderWidth: 1,
                  borderColor: prenatal ? 'rgba(251,191,36,0.4)' : 'rgba(255,255,255,0.25)',
                }}
              >
                <Text style={{ color: prenatal ? '#FCD34D' : '#fff', fontWeight: '700', fontSize: 11, letterSpacing: 0.3 }}>
                  {prenatal ? '👶 ' : '✨ '}{ageAt(child.birthdate, memory.date, lang)}
                </Text>
              </View>
              {current.totalInMemory > 1 && (
                <View style={{ backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 }}>
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 11 }}>
                    📸 {current.indexInMemory + 1}/{current.totalInMemory}
                  </Text>
                </View>
              )}
            </View>

            <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800', letterSpacing: -0.3 }}>
              {dayLabel(memory.date, lang)}
            </Text>

            {memory.note && (
              <ScrollView style={{ maxHeight: 100, marginTop: 8 }} showsVerticalScrollIndicator={false}>
                <Text style={{ color: 'rgba(255,255,255,0.92)', fontSize: 14, lineHeight: 21 }}>
                  {memory.note}
                </Text>
              </ScrollView>
            )}

            <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, marginTop: 10, textAlign: 'center' }}>
              {t('memoryDetail.swipeHint')}
            </Text>
          </View>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}
