# Design: Practice 01 Counter and Theme

## Technical Approach

Replace only the Home starter UI with a self-contained practice screen. `HomeScreen` owns `count` and explicit `theme` state, while a new typed `useThemeStyles(theme)` hook maps the selected local theme to all color-dependent styles. A safe-area-aware scroll container preserves centered presentation when space permits and allows vertical scrolling on compact phones. Expo 54 and the existing tab structure remain unchanged.

## Architecture Decisions

| Decision | Options and tradeoff | Choice and rationale |
|---|---|---|
| State ownership | Local `useState` is simple and resets with the route; shared context would add scope and imply cross-screen state. | Keep both states in `src/app/index.tsx`; the specification explicitly excludes persistence and navigation-wide behavior. |
| Theme boundary | Reuse system `useTheme()`, extend global tokens, or introduce a parameterized local hook. | Add `useThemeStyles(theme: ThemeMode): ThemeStyles`; manual light/dark state must be independent of the root system theme, and all theme branches stay outside the component. |
| Counter bound | Rely only on disabled UI or guard the update too. | Use `const MAX_COUNT = 10`, `disabled={count >= MAX_COUNT}`, and `setCount(current => Math.min(current + 1, MAX_COUNT))`; repeated or programmatic calls cannot exceed the bound. |
| Compact layout | Fixed centered view risks clipping; scrolling alone can pin content to the top. | Use `SafeAreaView > ScrollView` with `contentContainerStyle={{ flexGrow: 1 }}`, a centered max-width inner container, wrapping text, and retained bottom-tab padding. |
| Interaction feedback | Touchable components or new UI dependencies are unnecessary. | Use built-in `Pressable` style callbacks; enabled presses reduce opacity/scale, while disabled +1 uses a distinct theme style and suppresses pressed styling. |

## Data Flow

```text
Pressable action -> HomeScreen local state -> render
                         |
                         +-> useThemeStyles(theme) -> themed screen/card/text/control styles
count >= 10 -> disabled semantics + limit notice
```

Theme toggling uses `setTheme(current => current === 'light' ? 'dark' : 'light')`. Reset always calls `setCount(0)`.

## File Changes

| File | Action | Description |
|---|---|---|
| `src/app/index.tsx` | Modify | Remove starter imports/content; add state, guarded handlers, responsive layout, Pressables, accessibility metadata, count, and limit notice. |
| `src/hooks/use-theme-styles.ts` | Create | Define local theme types, palettes, and the stable typed theme-style API. |

No changes are required in `_layout.tsx`, navigation, shared system theme primitives, dependencies, or Expo configuration.

## Interfaces / Contracts

```ts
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

export function useThemeStyles(theme: ThemeMode): ThemeStyles;
```

The hook may memoize a `StyleSheet.create` result by `theme`; consumers receive named styles and never inspect palette values.

Each control uses `accessibilityRole="button"` and a specific label. +1 also supplies `accessibilityState={{ disabled: atLimit }}`. The count has a descriptive accessibility label; the visible limit message is announced with a polite live region where supported. The theme control label names the target theme.

## Testing Strategy

| Layer | What to verify | Approach |
|---|---|---|
| Static | Strict types, hook contract, imports | Run `.\\node_modules\\.bin\\tsc.cmd --noEmit`. |
| Behavioral | Initial 0, exact increments, cap at 10, defensive handler, reset, theme round trip | Manual Expo session; inspect state transitions and invoke repeated presses at the bound. |
| Responsive/accessibility | Compact iPhone/Android layout, scrolling, safe areas, wrapping, pressed/disabled states, labels | Exercise iOS and Android simulators/devices with small viewport and screen reader inspection. |

Strict TDD is false and no test runner exists, so this change adds no speculative test dependency. Verification must explicitly record that automated behavioral coverage is unavailable.

## Threat Matrix

N/A — no routing, shell, subprocess, VCS/PR automation, executable-file classification, or process-integration boundary.

## Migration / Rollout

No migration or feature flag is required. Rollback restores `src/app/index.tsx` and removes the new hook.

## Open Questions

None.
