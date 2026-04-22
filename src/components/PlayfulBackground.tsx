import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../theme/ThemeProvider';

type Decoration = { emoji: string; x: number; y: number; size: number; opacity: number; rotate: number };

function makeDecorations(emojis: string[], width: number, height: number, seed: number): Decoration[] {
  const rnd = (n: number) => {
    const x = Math.sin(seed + n * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  };
  const count = 18;
  return Array.from({ length: count }).map((_, i) => ({
    emoji: emojis[Math.floor(rnd(i) * emojis.length)],
    x: rnd(i + 100) * width,
    y: rnd(i + 200) * height,
    size: 24 + rnd(i + 300) * 26,
    opacity: 0.08 + rnd(i + 400) * 0.12,
    rotate: (rnd(i + 500) - 0.5) * 45,
  }));
}

export function PlayfulBackground({
  children,
  variant = 'default',
}: {
  children: React.ReactNode;
  variant?: 'default' | 'soft';
}) {
  const { colors } = useTheme();
  const { width, height } = useWindowDimensions();
  const decorations = makeDecorations(colors.playEmojis, width, height, colors.primary.charCodeAt(1));

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient
        colors={colors.backgroundGradient}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />
      <View pointerEvents="none" style={StyleSheet.absoluteFillObject}>
        <View
          style={{
            position: 'absolute',
            top: -80,
            right: -80,
            width: 220,
            height: 220,
            borderRadius: 110,
            backgroundColor: colors.primarySoft,
            opacity: 0.6,
          }}
        />
        <View
          style={{
            position: 'absolute',
            bottom: 120,
            left: -60,
            width: 160,
            height: 160,
            borderRadius: 80,
            backgroundColor: colors.surfaceAlt,
            opacity: 0.8,
          }}
        />
        <View
          style={{
            position: 'absolute',
            top: '40%',
            right: -40,
            width: 120,
            height: 120,
            borderRadius: 60,
            backgroundColor: colors.surfaceAlt,
            opacity: 0.6,
          }}
        />

        {decorations.map((d, i) => (
          <Text
            key={i}
            style={{
              position: 'absolute',
              left: d.x,
              top: d.y,
              fontSize: d.size,
              opacity: d.opacity,
              transform: [{ rotate: `${d.rotate}deg` }],
            }}
          >
            {d.emoji}
          </Text>
        ))}
      </View>
      {children}
    </View>
  );
}
