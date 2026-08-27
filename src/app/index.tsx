import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { type ThemeMode, useThemeStyles } from '@/hooks/use-theme-styles';

const MAX_COUNT = 10;

export default function HomeScreen() {
  const [count, setCount] = useState(0);
  const [theme, setTheme] = useState<ThemeMode>('light');
  const themeStyles = useThemeStyles(theme);
  const atLimit = count >= MAX_COUNT;
  const nextTheme = theme === 'light' ? 'dark' : 'light';

  const increment = () => {
    setCount((current) => Math.min(current + 1, MAX_COUNT));
  };

  const reset = () => {
    setCount(0);
  };

  const toggleTheme = () => {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'));
  };

  return (
    <SafeAreaView style={[styles.safeArea, themeStyles.screen]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Text style={[styles.title, themeStyles.heading]}>Counter practice</Text>
          <Text style={[styles.description, themeStyles.body]}>
            Keep the count below the limit, then explore the local theme switch.
          </Text>

          <View style={[styles.card, themeStyles.card]}>
            <Text accessibilityLabel={`Current count: ${count}`} style={[styles.count, themeStyles.count]}>
              {count}
            </Text>
            <Text style={[styles.counterLabel, themeStyles.body]}>of {MAX_COUNT}</Text>

            {atLimit ? (
              <Text accessibilityLiveRegion="polite" style={[styles.limitNotice, themeStyles.limitText]}>
                You have reached the maximum count. Reset to continue.
              </Text>
            ) : null}

            <View style={styles.actions}>
              <Pressable
                accessibilityLabel="Increase count by one"
                accessibilityRole="button"
                accessibilityState={{ disabled: atLimit }}
                disabled={atLimit}
                onPress={increment}
                style={({ pressed }) => [
                  styles.button,
                  themeStyles.primaryButton,
                  atLimit && themeStyles.disabledButton,
                  pressed && !atLimit && styles.pressedButton,
                ]}>
                <Text style={[styles.buttonLabel, themeStyles.buttonLabel]}>+1</Text>
              </Pressable>

              <Pressable
                accessibilityLabel="Reset count to zero"
                accessibilityRole="button"
                onPress={reset}
                style={({ pressed }) => [
                  styles.button,
                  themeStyles.secondaryButton,
                  pressed && styles.pressedButton,
                ]}>
                <Text style={[styles.buttonLabel, themeStyles.secondaryButtonLabel]}>Reset</Text>
              </Pressable>
            </View>
          </View>

          <Pressable
            accessibilityLabel={`Switch to ${nextTheme} theme`}
            accessibilityRole="button"
            onPress={toggleTheme}
            style={({ pressed }) => [
              styles.themeButton,
              themeStyles.secondaryButton,
              pressed && styles.pressedButton,
            ]}>
            <Text style={[styles.buttonLabel, themeStyles.secondaryButtonLabel]}>
              Switch to {nextTheme} theme
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 104,
  },
  content: {
    alignSelf: 'center',
    gap: 16,
    maxWidth: 420,
    width: '100%',
  },
  title: { fontSize: 30, fontWeight: '700', textAlign: 'center' },
  description: { fontSize: 16, lineHeight: 24, textAlign: 'center' },
  card: {
    alignItems: 'center',
    borderRadius: 24,
    elevation: 3,
    gap: 8,
    padding: 24,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  count: { fontSize: 72, fontVariant: ['tabular-nums'], fontWeight: '700', lineHeight: 84 },
  counterLabel: { fontSize: 16 },
  limitNotice: { fontSize: 15, fontWeight: '600', lineHeight: 22, marginTop: 8, textAlign: 'center' },
  actions: { flexDirection: 'row', gap: 12, marginTop: 16, width: '100%' },
  button: {
    alignItems: 'center',
    borderRadius: 12,
    flex: 1,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 16,
  },
  themeButton: {
    alignItems: 'center',
    borderRadius: 12,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 16,
  },
  buttonLabel: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
  pressedButton: { opacity: 0.78, transform: [{ scale: 0.98 }] },
});
