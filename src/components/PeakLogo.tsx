import Svg, { Rect, Path, Line, Circle, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../theme/ThemeProvider';

type Props = {
  size?: number;
  tone?: 'light' | 'dark';
};

export function PeakLogo({ size = 120, tone = 'light' }: Props) {
  const { gender } = useTheme();
  const w = 180;
  const h = 210;
  const scale = size / Math.max(w, h);

  const darkStroke = gender === 'girl' ? '#9D174D' : '#1E40AF';
  const darkAccent = gender === 'girl' ? '#F9A8D4' : '#93C5FD';
  const darkSnow = gender === 'girl' ? '#FBCFE8' : '#DBEAFE';
  const darkHorizon = gender === 'girl' ? '#F472B6' : '#60A5FA';

  const stroke = tone === 'light' ? '#F4F9FF' : darkStroke;
  const accent = tone === 'light' ? '#C8DFF0' : darkAccent;
  const snow = tone === 'light' ? '#C8DFF0' : darkSnow;
  const horizon = tone === 'light' ? '#7FB3D3' : darkHorizon;
  const subtle = accent;

  return (
    <Svg width={w * scale} height={h * scale} viewBox={`0 0 ${w} ${h}`} fill="none">
      <Rect x="12" y="4" width="156" height="172" rx="6" fill={stroke} fillOpacity="0.07" stroke={subtle} strokeWidth="1.2" />
      <Rect x="12" y="142" width="156" height="34" fill={stroke} fillOpacity="0.06" />
      <Line x1="12" y1="142" x2="168" y2="142" stroke={subtle} strokeWidth="0.6" opacity="0.4" />
      <Path d="M12 26 L12 4 L34 4" stroke={subtle} strokeWidth="1.8" />
      <Path d="M146 4 L168 4 L168 26" stroke={subtle} strokeWidth="1.8" />
      <Path d="M12 130 L12 142 L34 142" stroke={subtle} strokeWidth="1.8" />
      <Path d="M146 142 L168 142 L168 130" stroke={subtle} strokeWidth="1.8" />
      <Path d="M22 120 L55 68 L78 96 L55 68 Z" fill={subtle} fillOpacity="0.18" />
      <Path d="M158 120 L125 68 L102 96 L125 68 Z" fill={subtle} fillOpacity="0.18" />
      <Path d="M22 120 L90 22 L158 120 Z" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
      <Path d="M90 22 L106 56 L90 47 L74 56 Z" fill={snow} />
      <Line x1="24" y1="120" x2="156" y2="120" stroke={horizon} strokeWidth="0.9" opacity="0.55" />
      <Circle cx="90" cy="22" r="3.5" fill={subtle} />
      <Circle cx="90" cy="22" r="7" stroke={subtle} strokeWidth="0.5" fillOpacity="0" opacity="0.4" />
      <SvgText x="152" y="28" textAnchor="end" fontFamily="Georgia, serif" fontSize="7" fill={subtle} fillOpacity="0.5" letterSpacing="1">2024</SvgText>
      <Rect x="26" y="108" width="20" height="13" rx="2.5" stroke={subtle} strokeWidth="1" fillOpacity="0" opacity="0.55" />
      <Circle cx="36" cy="114.5" r="3.5" stroke={subtle} strokeWidth="0.9" fillOpacity="0" opacity="0.55" />
      <Circle cx="36" cy="114.5" r="1.5" fill={subtle} fillOpacity="0.35" />
      <Path d="M33 108 L34.5 105 L37.5 105 L39 108" stroke={subtle} strokeWidth="0.9" />
      <SvgText x="90" y="164" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="11" fill={subtle} fillOpacity="0.85" letterSpacing="4">memories</SvgText>
    </Svg>
  );
}
