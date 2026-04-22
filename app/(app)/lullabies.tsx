import { View, Text, Pressable, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../src/theme/ThemeProvider';
import { useT } from '../../src/i18n/LanguageProvider';
import { PlayfulBackground } from '../../src/components/PlayfulBackground';
import { Header } from '../../src/components/Header';
import { lullabies } from '../../src/data/lullabies';

export default function LullabiesScreen() {
  const { colors, spacing, radius, typography, shadow } = useTheme();
  const t = useT();

  const openSoon = () =>
    Alert.alert(t('lullabies.soonAlertTitle'), t('lullabies.soonAlertBody'), [{ text: t('lullabies.ok') }]);

  return (
    <PlayfulBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <Header title={t('lullabies.title')} subtitle={t('lullabies.subtitle')} back />

        <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
          <View
            style={{
              backgroundColor: colors.surface,
              borderRadius: radius.lg,
              padding: spacing.lg,
              marginBottom: spacing.lg,
              ...shadow.sm,
              shadowColor: colors.shadow,
              shadowOpacity: 0.1,
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.md,
            }}
          >
            <Text style={{ fontSize: 36 }}>🌙</Text>
            <View style={{ flex: 1 }}>
              <Text style={[typography.h3, { color: colors.text }]}>{t('lullabies.comingSoonTitle')}</Text>
              <Text style={{ color: colors.textMuted, fontSize: 13, marginTop: 2, lineHeight: 18 }}>
                {t('lullabies.comingSoonBody')}
              </Text>
            </View>
          </View>

          {lullabies.map((l) => (
            <Pressable
              key={l.id}
              onPress={openSoon}
              style={({ pressed }) => ({
                marginBottom: spacing.md,
                borderRadius: radius.lg,
                overflow: 'hidden',
                opacity: pressed ? 0.9 : 1,
                transform: [{ scale: pressed ? 0.99 : 1 }],
                ...shadow.sm,
                shadowColor: colors.shadow,
                shadowOpacity: 0.1,
              })}
            >
              <LinearGradient
                colors={l.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ padding: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: spacing.md }}
              >
                <View
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 20,
                    backgroundColor: 'rgba(255,255,255,0.22)',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ fontSize: 28 }}>{l.emoji}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800', letterSpacing: -0.2 }} numberOfLines={1}>
                    {l.title}
                  </Text>
                  <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 2 }} numberOfLines={1}>
                    {l.description} · {l.duration}
                  </Text>
                </View>
                <View
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.22)',
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: 999,
                  }}
                >
                  <Text style={{ color: '#fff', fontSize: 10, fontWeight: '800', letterSpacing: 0.5 }}>
                    {t('lullabies.soon')}
                  </Text>
                </View>
              </LinearGradient>
            </Pressable>
          ))}

          <View
            style={{
              backgroundColor: colors.surfaceAlt,
              borderRadius: radius.lg,
              padding: spacing.lg,
              marginTop: spacing.md,
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 32, marginBottom: 8 }}>💝</Text>
            <Text style={[typography.bodyStrong, { color: colors.text, textAlign: 'center' }]}>
              {t('lullabies.ownVoiceTitle')}
            </Text>
            <Text style={{ color: colors.textMuted, fontSize: 13, marginTop: 4, textAlign: 'center', lineHeight: 18 }}>
              {t('lullabies.ownVoiceBody')}
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </PlayfulBackground>
  );
}
