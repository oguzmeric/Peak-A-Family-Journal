import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, StatusBar, Platform } from 'react-native';
import { PeakLogo } from './PeakLogo';

function LoadingDots() {
  const dot1 = useRef(new Animated.Value(0.3)).current;
  const dot2 = useRef(new Animated.Value(0.3)).current;
  const dot3 = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const anim = (dot: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0.3, duration: 300, useNativeDriver: true }),
        ])
      );
    Animated.parallel([anim(dot1, 0), anim(dot2, 150), anim(dot3, 300)]).start();
  }, []);

  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {[dot1, dot2, dot3].map((dot, i) => (
        <Animated.View key={i} style={{ width: 5, height: 5, borderRadius: 2.5, backgroundColor: '#4A7FA5', opacity: dot }} />
      ))}
    </View>
  );
}

export default function SplashScreen({ onFinish }: { onFinish?: () => void }) {
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.88)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleY = useRef(new Animated.Value(16)).current;
  const subOpacity = useRef(new Animated.Value(0)).current;
  const forOpacity = useRef(new Animated.Value(0)).current;
  const dotOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(logoOpacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.spring(logoScale, { toValue: 1, friction: 7, tension: 50, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(titleOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(titleY, { toValue: 0, duration: 500, useNativeDriver: true }),
      ]),
      Animated.timing(subOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(forOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.delay(700),
      Animated.timing(dotOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.delay(600),
    ]).start(() => {
      if (onFinish) onFinish();
    });
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0F2540" />
      <View style={styles.glow} pointerEvents="none" />

      <View style={styles.content}>
        <Animated.View style={{ opacity: logoOpacity, transform: [{ scale: logoScale }], marginBottom: 28 }}>
          <PeakLogo size={180} />
        </Animated.View>

        <Animated.Text style={[styles.title, { opacity: titleOpacity, transform: [{ translateY: titleY }] }]}>
          PEAK
        </Animated.Text>

        <Animated.View style={[styles.divider, { opacity: subOpacity }]} />

        <Animated.Text style={[styles.sub, { opacity: subOpacity }]}>Her an bir doruk</Animated.Text>

        <Animated.Text style={[styles.forText, { opacity: forOpacity }]}>Doruk için ⛰️</Animated.Text>
      </View>

      <Animated.View style={[styles.dots, { opacity: dotOpacity }]}>
        <LoadingDots />
      </Animated.View>

      <Animated.Text style={[styles.version, { opacity: subOpacity }]}>v1.0.0</Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F2540', alignItems: 'center', justifyContent: 'center' },
  glow: {
    position: 'absolute',
    top: '25%',
    left: '15%',
    right: '15%',
    height: '40%',
    backgroundColor: 'rgba(127, 179, 211, 0.06)',
    borderRadius: 999,
  },
  content: { alignItems: 'center', justifyContent: 'center' },
  title: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontStyle: 'italic',
    fontSize: 48,
    color: '#F4F9FF',
    letterSpacing: 16,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  divider: { width: 48, height: 1, backgroundColor: '#4A7FA5', marginBottom: 10 },
  sub: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontSize: 10,
    color: '#4A7FA5',
    letterSpacing: 5,
    textTransform: 'uppercase',
    marginBottom: 14,
  },
  forText: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontStyle: 'italic',
    fontSize: 13,
    color: '#7FB3D3',
    letterSpacing: 1,
  },
  dots: { position: 'absolute', bottom: Platform.OS === 'ios' ? 60 : 48 },
  version: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 36 : 24,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontSize: 10,
    color: '#1B3A5C',
    letterSpacing: 2,
  },
});
