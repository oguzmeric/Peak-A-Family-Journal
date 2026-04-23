import { useCallback, useMemo } from 'react';
import { View, Text, Pressable, FlatList, RefreshControl, StyleSheet, ScrollView } from 'react-native';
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
          contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingVertical: spacing.md, paddingBottom: 140, gap: spacing.lg }}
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
          renderItem={({ item: m }) => {
            const photoCount = m.photos.length;
            const previewPhotos = m.photos.slice(0, 4);
            const remaining = photoCount - previewPhotos.length;
            return (
              <View
                style={{
                  borderRadius: radius.lg,
                  overflow: 'hidden',
                  backgroundColor: colors.surface,
                  ...shadow.sm,
                  shadowColor: colors.shadow,
                  shadowOpacity: 0.1,
                }}
              >
                {/* Üst başlık: tarih + yaş + foto sayısı */}
                <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>
                        {new Date(m.date).getDate()} {MONTHS[lang][monthIdx]}
                      </Text>
                      <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 2, fontWeight: '600' }}>
                        {ageAt(child.birthdate, m.date, lang)}
                      </Text>
                    </View>
                    {photoCount > 0 && (
                      <View style={{ backgroundColor: colors.primarySoft, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <Text style={{ fontSize: 11 }}>📸</Text>
                        <Text style={{ color: colors.primaryDark, fontSize: 11, fontWeight: '800' }}>{photoCount}</Text>
                      </View>
                    )}
                  </View>
                  {m.note && (
                    <Text style={{ color: colors.textSubtle, fontSize: 13, marginTop: 6, lineHeight: 18 }} numberOfLines={2}>
                      {m.note}
                    </Text>
                  )}
                </View>

                {/* Foto şeridi */}
                {photoCount > 0 ? (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.md, gap: spacing.sm }}
                  >
                    {previewPhotos.map((p, idx) => {
                      const isLast = idx === previewPhotos.length - 1 && remaining > 0;
                      return (
                        <Pressable
                          key={p.id}
                          onPress={() => router.push(`/(app)/memory/${m.id}?index=${idx}` as any)}
                          style={({ pressed }) => [
                            {
                              width: 120,
                              height: 160,
                              borderRadius: radius.md,
                              overflow: 'hidden',
                              backgroundColor: colors.surfaceAlt,
                              transform: [{ scale: pressed ? 0.97 : 1 }],
                            },
                          ]}
                        >
                          {p.thumb_url || p.signed_url ? (
                            <Image
                              source={{ uri: p.thumb_url ?? p.signed_url }}
                              style={StyleSheet.absoluteFill}
                              contentFit="cover"
                              transition={200}
                              cachePolicy="memory-disk"
                            />
                          ) : (
                            <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
                              <Text style={{ fontSize: 28 }}>📷</Text>
                            </View>
                          )}
                          {isLast && (
                            <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' }]}>
                              <Text style={{ color: '#fff', fontSize: 24, fontWeight: '800' }}>+{remaining}</Text>
                              <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 11, fontWeight: '600', marginTop: 2 }}>{t('timeline.photos')}</Text>
                            </View>
                          )}
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                ) : (
                  <Pressable
                    onPress={() => router.push(`/(app)/memory/${m.id}` as any)}
                    style={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.md, flexDirection: 'row', alignItems: 'center', gap: 8 }}
                  >
                    <Text style={{ fontSize: 22 }}>📝</Text>
                    <Text style={{ color: colors.textMuted, fontSize: 13, fontStyle: 'italic' }}>
                      {t('month.noteOnly') ?? 'Sadece not'}
                    </Text>
                  </Pressable>
                )}
              </View>
            );
          }}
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
