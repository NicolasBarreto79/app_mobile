# Proposal: Practice 01 Counter and Theme

## Intent

Replace the generic Home starter content with a focused React Native practice screen that demonstrates two independent local state concerns: a bounded counter and an explicit light/dark theme. The result should be clear, responsive, and usable across small iPhone and Android screens while remaining on Expo 54.

## Scope

### In Scope
- Render a large centered count, initially `0`, with `+1` and `Reset` actions.
- Disable `+1` at `10` and display a visible limit notice.
- Toggle local theme state, initially light, across the screen background, typography, and counter card.
- Extract a typed `useThemeStyles()` hook for theme-dependent styles.
- Add `Pressable` interaction feedback appropriate for iOS and Android.
- Preserve responsive spacing and safe-area behavior on compact phones.

### Out of Scope
- Persisting counter or theme state.
- Backend or API integration.
- Expanding or restructuring navigation.
- Upgrading Expo SDK 54.
- E-commerce domain functionality.

## Capabilities

### New Capabilities
- `counter-theme-practice`: Local bounded counter behavior, manual light/dark presentation, responsive layout, and cross-platform press feedback on the Home route.

### Modified Capabilities
- None.

## Approach

Incrementally replace `src/app/index.tsx` starter content and keep the existing Home route. Use `useState` for count and theme, enforce the upper bound in both control state and update logic, and derive typed theme styles through `useThemeStyles()`. Use React Native `Pressable` state to express pressed and disabled feedback without new dependencies.

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `src/app/index.tsx` | Modified | Home screen composition, local state, actions, limit notice, and responsive layout. |
| `src/hooks/use-theme-styles.ts` | New | Typed hook returning theme-dependent screen, card, and typography styles. |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Local theme conflicts visually with root system theme | Medium | Scope theme styling to the practice screen and define explicit light/dark tokens. |
| Compact screens clip controls or notice text | Medium | Use safe-area-aware flexible layout, bounded spacing, and wrapping text. |
| Disabled and pressed states lack clarity | Low | Provide distinct visual states and prevent increments in the handler. |

## Rollback Plan

Restore the prior Home route and remove the new theme-style hook; no data migration or dependency rollback is required.

## Dependencies

- Existing Expo 54, React 19, React Native 0.81, and Expo Router stack only.

## Success Criteria

- [ ] Count starts at 0, increments by one, resets to 0, never exceeds 10, and shows a notice at the limit.
- [ ] Theme starts light and toggles background, typography, and card styles.
- [ ] `useThemeStyles()` is typed and owns theme-dependent styles.
- [ ] Buttons expose pressed and disabled feedback on iOS and Android.
- [ ] The screen remains centered, readable, and operable on small phone layouts.
