import { Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
const guidelineBaseWidth = 375;
export const scale = (size: number) => Math.round((width / guidelineBaseWidth) * size);
export const mscale = (size: number, factor = 0.5) => Math.round(size + (scale(size) - size) * factor);

export const Colors = {
  primary:        '#5B4FE9',
  primaryLight:   '#EDE9FF',
  primaryDark:    '#4A3FD0',
  danger:         '#EF4444',
  dangerSoft:     '#FEF2F2',
  warning:        '#F59E0B',
  success:        '#10B981',
  white:          '#FFFFFF',
  bg:             '#F5F4FA',
  surface:        '#FFFFFF',
  surfaceElevated:'#FFFFFF',
  border:         '#E8E6F0',
  dividerSoft:    '#F0EEF6',
  text:           '#1A1A2E',
  textSecondary:  '#5A5870',
  textSub:        '#6B6880',
  textTertiary:   '#9B98AE',
  textMuted:      '#A09BB8',
};

export const Spacing = { xs: scale(4), sm: scale(8), md: scale(16), lg: scale(24), xl: scale(32), xxl: scale(44) };

export const Radius = { sm: scale(8), md: scale(12), lg: scale(16), xl: scale(22), full: 999 };

export const Typography = {
  h1:    { fontSize: mscale(28), fontWeight: '700' as const, color: Colors.text, letterSpacing: -0.5 },
  h2:    { fontSize: mscale(22), fontWeight: '700' as const, color: Colors.text, letterSpacing: -0.3 },
  h3:    { fontSize: mscale(16), fontWeight: '600' as const, color: Colors.text, letterSpacing: -0.2 },
  body:  { fontSize: mscale(15), fontWeight: '400' as const, color: Colors.text },
  small: { fontSize: mscale(13), fontWeight: '400' as const, color: Colors.textSecondary },
  tiny:  { fontSize: mscale(11), fontWeight: '600' as const, color: Colors.textTertiary },
};

export const Shadow = {
  card: {
    shadowColor: '#1A1A2E',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  floating: {
    shadowColor: '#5B4FE9',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
};

export const withAlpha = (hex: string, alpha: string): string => hex + alpha;
