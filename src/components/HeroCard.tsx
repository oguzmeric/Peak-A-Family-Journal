import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../theme/ThemeProvider';

export function HeroCard({ children, style }: { children: React.ReactNode; style?: any }) {
  const { colors, radius, shadow } = useTheme();
  return (
    <View style={[{ borderRadius: radius.xl, overflow: 'hidden', ...shadow.md, shadowColor: colors.shadow, shadowOpacity: 0.3 }, style]}>
      <LinearGradient
        colors={colors.primaryGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />
      <View pointerEvents="none" style={StyleSheet.absoluteFillObject}>
        <View style={{ position: 'absolute', top: -30, right: -30, width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.18)' }} />
        <View style={{ position: 'absolute', bottom: -40, left: -20, width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(255,255,255,0.12)' }} />
        <Text style={{ position: 'absolute', top: 14, left: 18, fontSize: 20, opacity: 0.4 }}>{colors.playEmojis[0]}</Text>
        <Text style={{ position: 'absolute', bottom: 14, right: 22, fontSize: 22, opacity: 0.4 }}>{colors.playEmojis[2]}</Text>
        <Text style={{ position: 'absolute', top: '45%', right: 14, fontSize: 16, opacity: 0.35 }}>{colors.playEmojis[3]}</Text>
      </View>
      <View style={{ padding: 24 }}>{children}</View>
    </View>
  );
}
