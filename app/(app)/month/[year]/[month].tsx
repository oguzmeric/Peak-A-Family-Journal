import { useCallback, useMemo } from 'react';
import { View, Text, Pressable, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTheme } from '../../../../src/theme/ThemeProvider';
import { useLang, useT } from '../../../../src/i18n/LanguageProvider';
import { useAppStore } from '../../../../src/store/useAppStore';
import { fetchMemories } from '../../../../src/lib/queries';
import { ageAt, MONTHS } from '../../../../src/lib/age';
import { PlayfulBackground } from '../../../../src/components/PlayfulBackground';


export default function MonthView() {
  const params = useLocalSearchParams<{ year: string; month: string }>();
  const year = parseInt(params.year ?? '0', 10);
  const monthIdx = parseInt(params.month ?? '1', 10) - 1;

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

  useFocusEffect(
    useCallback(() => {
      qc.invalidateQueries({ queryKey: ['memories', child?.id] });
    }, [qc, child?.id])
  );

  const filtered = useMemo(() => {
    if (!data) return [];
    return data.filter((m) => {
      const d = new Date(m.date);
      return d.getFullYear() === year && d.getMonth() === monthIdx;
    });
  }, [data, year, monthIdx]);

  if (!child) return null;

  const defaultDate = `${year}-${String(monthIdx + 1).padStart(2, '0')}-15`;

  return (
    <PlayfulBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.md, justifyContent: 'space-between' }}>
          <Pressable onPress={() => router.back()} hitSlop={10} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', ...shadow.sm }}>
            <Text style={{ color: colors.primary, fontSize: 22, fontWeight: '600', lineHeight: 24 }}>‹</Text>
          </Pressable>
          <View style={{ alignItems: 'center' }}>
            <Text style={[typography.h2, { color: colors.text }]}>{MONTHS[lang][monthIdx]} {year}</Text>
            <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 2 }}>{filtered.length} {t('timeline.memories')}</Text>
          </View>
          <View style={{ width: 42 }} />
        </View>

        <FlatList
          data={filtered}
          keyExtractor={(m) => m.id}
          numColumns={2}
          columnWrapperStyle={{ gap: spacing.md, paddingHorizontal: spacing.xl }}
          contentContainerStyle={{ paddingVertical: spacing.md, paddingBottom: 140, gap: spacing.md }}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />}
          ListEmptyComponent={
            <View style={{ padding: spacing.xl, margin: spacing.xl, backgroundColor: colors.surface, borderRadius: radius.lg, alignItems: 'center', ...shadow.sm }}>
              <Text style={{ fontSize: 48, marginBottom: 12 }}>🗓️</Text>
              <Text style={[typography.h3, { color: colors.text, marginBottom: 4 }]}>{t('month.emptyTitle')}</Text>
              <Text style={{ color: colors.textMuted, textAlign: 'center', fontSize: 14 }}>
                {t('month.emptyBody', { month: MONTHS[lang][monthIdx], year } as any).replace('{month}', MONTHS[lang][monthIdx]).replace('{year}', String(year))}
              </Text>
            </View>
          }
          renderItem={({ item: m }) => (
            <Pressable
              onPress={() => router.push(`/(app)/memory/${m.id}` as any)}
              style={({ pressed }) => [
                {
                  flex: 1,
                  aspectRatio: 0.85,
                  borderRadius: radius.lg,
                  overflow: 'hidden',
                  backgroundColor: colors.surface,
                  ...shadow.sm,
                  shadowColor: colors.shadow,
                  shadowOpacity: 0.1,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                },
              ]}
            >
              {m.photos[0]?.signed_url ? (
                <>
                  <Image
                    source={{ uri: m.photos[0].thumb_url ?? m.photos[0].signed_url }}
                    style={StyleSheet.absoluteFill}
                    contentFit="cover"
                    transition={200}
                    cachePolicy="memory-disk"
                  />
                  <LinearGradient colors={['transparent', 'rgba(0,0,0,0.7)']} style={StyleSheet.absoluteFill} />
                </>
              ) : (
                <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }]}>
                  <Text style={{ fontSize: 40 }}>📝</Text>
                </View>
              )}
              {m.photos.length > 1 && (
                <View style={{ position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 }}>
                  <Text style={{ color: '#fff', fontWeight: '800', fontSize: 11 }}>+{m.photos.length - 1}</Text>
                </View>
              )}
              <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 12 }}>
                <Text style={{ color: '#fff', fontSize: 13, fontWeight: '800' }}>
                  {new Date(m.date).getDate()} {MONTHS[lang][monthIdx]}
                </Text>
                <Text style={{ color: mode === 'night' ? '#ffffff' : 'rgba(255,255,255,0.85)', fontSize: 11, marginTop: 2, fontWeight: mode === 'night' ? '700' : '500' }}>
                  {ageAt(child.birthdate, m.date, lang)}
                </Text>
                {m.note && (
                  <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 11, marginTop: 4 }} numberOfLines={1}>
                    {m.note}
                  </Text>
                )}
              </View>
            </Pressable>
          )}
        />

        <View style={{ position: 'absolute', bottom: 28, right: 24, borderRadius: 36, ...shadow.lg, shadowColor: colors.shadow, shadowOpacity: 0.4 }}>
          <LinearGradient
            colors={colors.primaryGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ width: 68, height: 68, borderRadius: 34, overflow: 'hidden' }}
          >
            <Pressable
              onPress={() => router.push(`/(app)/add?defaultDate=${defaultDate}` as any)}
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
