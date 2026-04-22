import { useCallback, useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView, RefreshControl, StyleSheet, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useFocusEffect } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTheme } from '../../src/theme/ThemeProvider';
import { useLang, useT } from '../../src/i18n/LanguageProvider';
import { useAppStore } from '../../src/store/useAppStore';
import { fetchMemories, MemoryWithPhotos } from '../../src/lib/queries';
import { ageAt, yearsBetween, monthShort, MONTHS } from '../../src/lib/age';
import { PlayfulBackground } from '../../src/components/PlayfulBackground';
import { HeroCard } from '../../src/components/HeroCard';
import { PeakLogo } from '../../src/components/PeakLogo';


type MonthBucket = {
  month: number;
  count: number;
  photoCount: number;
  firstPhoto?: string;
};

function bucketByMonth(memories: MemoryWithPhotos[], year: number): MonthBucket[] {
  const buckets: MonthBucket[] = Array.from({ length: 12 }, (_, m) => ({ month: m, count: 0, photoCount: 0 }));
  memories.forEach((m) => {
    const d = new Date(m.date);
    if (d.getFullYear() !== year) return;
    const b = buckets[d.getMonth()];
    b.count += 1;
    b.photoCount += m.photos.length;
    if (!b.firstPhoto) {
      const first = m.photos[0];
      b.firstPhoto = first?.thumb_url ?? first?.signed_url;
    }
  });
  return buckets;
}

export default function Timeline() {
  const { colors, spacing, typography, radius, shadow, mode } = useTheme();
  const { lang } = useLang();
  const t = useT();
  const router = useRouter();
  const qc = useQueryClient();
  const child = useAppStore((s) => s.activeChild);

  const { data, refetch, isRefetching } = useQuery({
    queryKey: ['memories', child?.id],
    queryFn: () => fetchMemories(child!.id),
    enabled: !!child,
  });

  const memories = data ?? [];
  const years = useMemo(() => (child ? yearsBetween(child.birthdate) : []), [child]);
  const [selectedYear, setSelectedYear] = useState<number>(() => new Date().getFullYear());

  useFocusEffect(
    useCallback(() => {
      qc.invalidateQueries({ queryKey: ['memories', child?.id] });
    }, [qc, child?.id])
  );

  if (!child) return null;

  const totalPhotos = memories.reduce((a, m) => a + m.photos.length, 0);
  const buckets = bucketByMonth(memories, selectedYear);
  const activeYear = years.includes(selectedYear) ? selectedYear : years[0];

  return (
    <PlayfulBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 140 }}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />}
        >
          <View style={{ paddingHorizontal: spacing.xl, paddingTop: spacing.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.lg }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <PeakLogo size={36} tone="dark" />
                <Text style={{ color: colors.primaryDark, fontSize: 22, fontWeight: '800', letterSpacing: -0.3 }}>Peak</Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Pressable
                  onPress={() => router.push('/(app)/lullabies')}
                  style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', ...shadow.sm }}
                >
                  <Text style={{ fontSize: 18 }}>🌙</Text>
                </Pressable>
                <Pressable
                  onPress={() => router.push('/(app)/family')}
                  style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', ...shadow.sm }}
                >
                  <Text style={{ fontSize: 18 }}>👨‍👩‍👧</Text>
                </Pressable>
                <Pressable
                  onPress={() => router.push('/(app)/profile')}
                  style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', ...shadow.sm }}
                >
                  <Text style={{ fontSize: 18 }}>⚙️</Text>
                </Pressable>
              </View>
            </View>

            <HeroCard>
              <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 12, fontWeight: '700', letterSpacing: 1 }}>MERHABA 👋</Text>
              <Text style={{ color: '#fff', fontSize: 34, fontWeight: '800', marginTop: 4, letterSpacing: -0.5 }}>{child.name}</Text>
              <Text style={{ color: mode === 'night' ? '#ffffff' : 'rgba(255,255,255,0.95)', fontSize: 15, marginTop: 2, fontWeight: mode === 'night' ? '700' : '500' }}>{ageAt(child.birthdate)}</Text>
              <View style={{ flexDirection: 'row', marginTop: spacing.lg, gap: 8 }}>
                <View style={{ backgroundColor: 'rgba(255,255,255,0.22)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, flexDirection: 'row', gap: 6 }}>
                  <Text style={{ fontSize: 13 }}>📖</Text>
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>{memories.length} anı</Text>
                </View>
                {totalPhotos > 0 && (
                  <View style={{ backgroundColor: 'rgba(255,255,255,0.22)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, flexDirection: 'row', gap: 6 }}>
                    <Text style={{ fontSize: 13 }}>📸</Text>
                    <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>{totalPhotos} foto</Text>
                  </View>
                )}
              </View>
            </HeroCard>
          </View>

          <View style={{ paddingHorizontal: spacing.xl, marginTop: spacing.xl }}>
            <Text style={{ color: colors.textMuted, fontSize: 12, fontWeight: '700', letterSpacing: 1, marginBottom: spacing.sm }}>{t('timeline.selectYear')}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
              {years.map((y) => {
                const active = y === activeYear;
                return (
                  <Pressable
                    key={y}
                    onPress={() => setSelectedYear(y)}
                    style={{
                      paddingHorizontal: 18,
                      paddingVertical: 10,
                      borderRadius: 999,
                      backgroundColor: active ? colors.primary : colors.surface,
                      borderWidth: active ? 0 : 1,
                      borderColor: colors.border,
                      ...(active ? { ...shadow.sm, shadowColor: colors.shadow, shadowOpacity: 0.25 } : {}),
                    }}
                  >
                    <Text style={{ color: active ? '#fff' : colors.textMuted, fontWeight: '800', fontSize: 14 }}>{y}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', padding: spacing.xl, paddingTop: spacing.md, gap: spacing.md }}>
            {buckets.map((b) => {
              const empty = b.count === 0;
              return (
                <Pressable
                  key={b.month}
                  onPress={() => router.push(`/(app)/month/${activeYear}/${b.month + 1}` as any)}
                  style={({ pressed }) => [
                    {
                      width: '47%',
                      aspectRatio: 1,
                      borderRadius: radius.lg,
                      overflow: 'hidden',
                      backgroundColor: empty ? colors.surfaceAlt : colors.surface,
                      borderWidth: 1,
                      borderColor: colors.border,
                      ...shadow.sm,
                      shadowColor: colors.shadow,
                      shadowOpacity: mode === 'night' ? 0.25 : 0.1,
                      transform: [{ scale: pressed ? 0.97 : 1 }],
                    },
                  ]}
                >
                  {b.firstPhoto ? (
                    <>
                      <Image source={{ uri: b.firstPhoto }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
                      <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.65)']} style={StyleSheet.absoluteFill} />
                    </>
                  ) : (
                    <LinearGradient
                      colors={mode === 'night' ? [colors.surfaceAlt, colors.surface] : [colors.surfaceAlt, colors.background]}
                      style={StyleSheet.absoluteFill}
                    />
                  )}
                  <View style={{ flex: 1, justifyContent: 'space-between', padding: spacing.md }}>
                    <View style={{ alignSelf: 'flex-start', backgroundColor: empty ? colors.primarySoft : 'rgba(255,255,255,0.95)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 }}>
                      <Text style={{ color: empty ? (mode === 'night' ? colors.primary : colors.primaryDark) : colors.primaryDark, fontWeight: '800', fontSize: 11 }}>
                        {b.count > 0 ? `${b.count} ${t('timeline.memories')}` : t('timeline.monthEmpty')}
                      </Text>
                    </View>
                    <View>
                      <Text style={{ color: empty ? colors.text : '#fff', fontSize: 20, fontWeight: '800', letterSpacing: -0.3 }}>
                        {MONTHS[lang][b.month]}
                      </Text>
                      {b.photoCount > 0 && (
                        <Text style={{ color: empty ? colors.textMuted : 'rgba(255,255,255,0.9)', fontSize: 12, fontWeight: '600', marginTop: 2 }}>
                          📸 {b.photoCount} {t('timeline.photos')}
                        </Text>
                      )}
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        <View style={{ position: 'absolute', bottom: 28, right: 24, borderRadius: 36, ...shadow.lg, shadowColor: colors.shadow, shadowOpacity: 0.4 }}>
          <LinearGradient
            colors={colors.primaryGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ width: 68, height: 68, borderRadius: 34, overflow: 'hidden' }}
          >
            <Pressable
              onPress={() => router.push('/(app)/add')}
              style={({ pressed }) => ({ width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.95 : 1 }] })}
            >
              <Text style={{ color: '#fff', fontSize: 34, fontWeight: '300', lineHeight: 36 }}>+</Text>
            </Pressable>
          </LinearGradient>
        </View>
      </SafeAreaView>
    </PlayfulBackground>
  );
}
