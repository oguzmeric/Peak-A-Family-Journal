export type Gender = 'boy' | 'girl';
export type Mode = 'day' | 'night';

export type Palette = {
  primary: string;
  primaryDark: string;
  primarySoft: string;
  primaryGradient: [string, string];
  backgroundGradient: [string, string, string];
  accent: string;
  accent2: string;
  accent3: string;
  background: string;
  surface: string;
  surfaceAlt: string;
  card: string;
  border: string;
  borderSoft: string;
  text: string;
  textMuted: string;
  textSubtle: string;
  textOnPrimary: string;
  success: string;
  danger: string;
  shadow: string;
  playEmojis: string[];
};

export const boyPalette: Palette = {
  primary: '#3B82F6',
  primaryDark: '#1D4ED8',
  primarySoft: '#DBEAFE',
  primaryGradient: ['#60A5FA', '#2563EB'],
  backgroundGradient: ['#EFF6FF', '#F8FAFF', '#FFFFFF'],
  accent: '#38BDF8',
  accent2: '#FBBF24',
  accent3: '#A78BFA',
  background: '#F5F9FF',
  surface: '#FFFFFF',
  surfaceAlt: '#EFF6FF',
  card: '#FFFFFF',
  border: '#C6D6F0',
  borderSoft: '#DCE7F9',
  text: '#0B1B3B',
  textMuted: '#5B6B86',
  textSubtle: '#95A3BA',
  textOnPrimary: '#FFFFFF',
  success: '#10B981',
  danger: '#EF4444',
  shadow: '#1E40AF',
  playEmojis: ['⛅', '🌟', '🎈', '🚀', '⭐', '☁️', '🐻', '🦊'],
};

export const girlPalette: Palette = {
  primary: '#EC4899',
  primaryDark: '#BE185D',
  primarySoft: '#FCE7F3',
  primaryGradient: ['#F9A8D4', '#DB2777'],
  backgroundGradient: ['#FDF2F8', '#FFF8FC', '#FFFFFF'],
  accent: '#F472B6',
  accent2: '#FBBF24',
  accent3: '#C084FC',
  background: '#FFF6FB',
  surface: '#FFFFFF',
  surfaceAlt: '#FDF2F8',
  card: '#FFFFFF',
  border: '#F0BDD4',
  borderSoft: '#F6D6E4',
  text: '#2A0E22',
  textMuted: '#7A5A6E',
  textSubtle: '#B89CAF',
  textOnPrimary: '#FFFFFF',
  success: '#10B981',
  danger: '#EF4444',
  shadow: '#BE185D',
  playEmojis: ['🌸', '🌷', '🌈', '🦋', '💖', '☁️', '🎀', '🌻'],
};

export const boyNightPalette: Palette = {
  primary: '#60A5FA',
  primaryDark: '#BFDBFE',
  primarySoft: '#1E3A8A',
  primaryGradient: ['#3B82F6', '#1E40AF'],
  backgroundGradient: ['#0B1220', '#111B2E', '#0B1220'],
  accent: '#38BDF8',
  accent2: '#FBBF24',
  accent3: '#A78BFA',
  background: '#0B1220',
  surface: '#162033',
  surfaceAlt: '#1F2B44',
  card: '#162033',
  border: '#334662',
  borderSoft: '#1F2B44',
  text: '#F1F5F9',
  textMuted: '#B5C2D9',
  textSubtle: '#7E8DA8',
  textOnPrimary: '#0B1220',
  success: '#34D399',
  danger: '#F87171',
  shadow: '#000000',
  playEmojis: ['🌙', '✨', '⭐', '🌟', '☁️', '💫', '🪐', '🛰️'],
};

export const girlNightPalette: Palette = {
  primary: '#F472B6',
  primaryDark: '#FBCFE8',
  primarySoft: '#701A3D',
  primaryGradient: ['#EC4899', '#9D174D'],
  backgroundGradient: ['#170911', '#23101C', '#170911'],
  accent: '#F9A8D4',
  accent2: '#FBBF24',
  accent3: '#C084FC',
  background: '#170911',
  surface: '#251321',
  surfaceAlt: '#331A2C',
  card: '#251321',
  border: '#5A2B43',
  borderSoft: '#331A2C',
  text: '#FEF1F9',
  textMuted: '#E0B7CF',
  textSubtle: '#A07B92',
  textOnPrimary: '#170911',
  success: '#34D399',
  danger: '#F87171',
  shadow: '#000000',
  playEmojis: ['🌙', '✨', '🌸', '💖', '🌟', '💫', '🎀', '🌷'],
};

export const palettes: Record<Gender, Record<Mode, Palette>> = {
  boy: { day: boyPalette, night: boyNightPalette },
  girl: { day: girlPalette, night: girlNightPalette },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const radius = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 30,
  full: 999,
};

export const typography = {
  display: { fontSize: 38, fontWeight: '800' as const, letterSpacing: -0.5 },
  h1: { fontSize: 28, fontWeight: '800' as const, letterSpacing: -0.3 },
  h2: { fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.2 },
  h3: { fontSize: 17, fontWeight: '700' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, fontWeight: '600' as const },
  caption: { fontSize: 13, fontWeight: '500' as const },
  small: { fontSize: 12, fontWeight: '600' as const, letterSpacing: 0.4 },
};

export const shadow = {
  sm: {
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  lg: {
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
};
