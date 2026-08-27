import { useMemo } from 'react';
import { StyleSheet, type TextStyle, type ViewStyle } from 'react-native';

export type ThemeMode = 'light' | 'dark';

export type ThemeStyles = Readonly<{
  screen: ViewStyle;
  card: ViewStyle;
  heading: TextStyle;
  count: TextStyle;
  body: TextStyle;
  primaryButton: ViewStyle;
  secondaryButton: ViewStyle;
  buttonLabel: TextStyle;
  secondaryButtonLabel: TextStyle;
  disabledButton: ViewStyle;
  limitText: TextStyle;
}>;

const palettes = {
  light: {
    background: '#F5F7FB', card: '#FFFFFF', text: '#172033', mutedText: '#526176', primary: '#1D4ED8', primaryText: '#FFFFFF', secondary: '#E2E8F0', secondaryText: '#1E293B', disabled: '#CBD5E1', limit: '#B45309',
  },
  dark: {
    background: '#111827', card: '#1F2937', text: '#F8FAFC', mutedText: '#CBD5E1', primary: '#60A5FA', primaryText: '#0F172A', secondary: '#334155', secondaryText: '#F8FAFC', disabled: '#475569', limit: '#FCD34D',
  },
} as const;

export function useThemeStyles(theme: ThemeMode): ThemeStyles {
  return useMemo(() => {
    const palette = palettes[theme];

    return StyleSheet.create({
      screen: { backgroundColor: palette.background },
      card: { backgroundColor: palette.card, shadowColor: theme === 'light' ? '#0F172A' : '#000000' },
      heading: { color: palette.text },
      count: { color: palette.text },
      body: { color: palette.mutedText },
      primaryButton: { backgroundColor: palette.primary },
      secondaryButton: { backgroundColor: palette.secondary },
      buttonLabel: { color: palette.primaryText },
      secondaryButtonLabel: { color: palette.secondaryText },
      disabledButton: { backgroundColor: palette.disabled },
      limitText: { color: palette.limit },
    });
  }, [theme]);
}
