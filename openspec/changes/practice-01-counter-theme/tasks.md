# Tasks: Practice 01 Counter and Theme

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | 160–240 |
| 400-line budget risk | Low |
| Chained PRs recommended | No |
| Suggested split | Single PR |
| Delivery strategy | ask-on-risk |
| Chain strategy | pending |

Decision needed before apply: Yes
Chained PRs recommended: No
Chain strategy: pending
400-line budget risk: Low

### Suggested Work Units

| Unit | Goal | Likely PR | Focused test command | Runtime harness | Rollback boundary |
|------|------|-----------|----------------------|-----------------|-------------------|
| 1 | Deliver bounded counter and local theme practice screen | PR 1 | `.\\node_modules\\.bin\\tsc.cmd --noEmit` | `npx expo start`; manually exercise iOS/Android compact viewport and accessibility states because no automated runner exists | Revert `src/app/index.tsx` and delete `src/hooks/use-theme-styles.ts` |

## Phase 1: Typed Theme Foundation

- [x] 1.1 Create `src/hooks/use-theme-styles.ts` with `ThemeMode`, readonly `ThemeStyles`, explicit light/dark palettes, and `useThemeStyles(theme)` returning screen, card, typography, controls, disabled, and limit styles.
- [x] 1.2 Keep the hook independent of system `useTheme()`; ensure both variants provide readable contrast and stable named style keys.

## Phase 2: Home Counter and Theme UI

- [x] 2.1 Replace starter content in `src/app/index.tsx`; own `count` (initial 0) and `theme` (initial light) with `MAX_COUNT = 10`.
- [x] 2.2 Add guarded increment (`Math.min`/early guard), Reset, and theme-toggle handlers; disable +1 at/above 10 and render a visible wrapping limit notice while keeping Reset usable.
- [x] 2.3 Compose `SafeAreaView > ScrollView` with `flexGrow: 1`, centered max-width content, compact-safe spacing, and bottom-tab clearance; consume all theme-dependent styles through `useThemeStyles()`.
- [x] 2.4 Implement Pressable +1, Reset, and theme controls with pressed feedback, disabled styling/semantics, explicit accessibility labels/roles/states, and readable count/limit announcements.

## Phase 3: Verification

- [x] 3.1 Run `.\\node_modules\\.bin\\tsc.cmd --noEmit`; record the result and confirm no dependency/config changes.
- [ ] 3.2 In Expo, verify initial 0, increments 0→10, defensive no-op at 10, Reset, and visible limit notice (spec scenarios). Pending: requires an interactive Expo/device session.
- [ ] 3.3 Verify light↔dark round trip, pressed/disabled behavior, accessibility metadata, safe areas, wrapping, and non-clipping compact iPhone/Android layouts; record automated behavioral coverage as unavailable. Pending: requires an interactive Expo/device and assistive-technology session.

## Phase 4: Cleanup

- [x] 4.1 Remove unused starter imports/content and retain existing navigation/layout files unchanged.
