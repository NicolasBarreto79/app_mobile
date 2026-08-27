# Tasks: Practice 02 Persistent To-Do

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | 560 authored lines |
| 400-line budget risk | High |
| Chained PRs recommended | Yes |
| Suggested split | PR 1: persistence foundation → PR 2: UI, interactions, and tab integration |
| Delivery strategy | ask-on-risk |
| Chain strategy | stacked-to-main |

Decision needed before apply: Resolved — stacked-to-main slice 2.
Chained PRs recommended: Yes
Chain strategy: stacked-to-main
400-line budget risk: High

### Suggested Work Units

| Unit | Goal | Likely PR | Focused test command | Runtime harness | Rollback boundary |
|------|------|-----------|----------------------|-----------------|-------------------|
| 1 | Install AsyncStorage and implement the canonical persistent-todo hook | PR 1 | `.\\node_modules\\.bin\\tsc.cmd --noEmit` | Expo: mount To-Do, add a task, relaunch, confirm restoration; inject malformed/read/write faults during verification | Revert `src/hooks/use-persistent-todos.ts` and dependency manifest changes |
| 2 | Build row/route UI, interactions, accessibility, animation fallback, and tab wiring | PR 2 | `.\\node_modules\\.bin\\tsc.cmd --noEmit` | Expo Android/iOS/web: add, toggle, filter, double-tap edit, long-press confirm/cancel, compact layout and accessibility actions | Revert `src/app/todo.tsx`, `src/components/todo-item.tsx`, and `src/components/app-tabs.tsx` |

## Phase 1: Persistence Foundation

- [x] 1.1 Run `npx expo install @react-native-async-storage/async-storage`; record the Expo-compatible version in `package.json` and lockfile.
- [x] 1.2 Create `src/hooks/use-persistent-todos.ts` with `Todo`, filter, and versioned envelope types; validate records, generate collision-safe stable IDs, hydrate once, and gate writes until hydration completes.
- [x] 1.3 Add serialized post-hydration persistence and mutation APIs for trimmed add, completion toggle, title update, and deletion; preserve UI state on storage failure and expose non-blocking notices.

## Phase 2: UI and Integration

- [x] 2.1 Create memoized `src/components/todo-item.tsx` with 250 ms single/double-tap disambiguation, long-press `Alert` confirmation, inline edit validation/cancel/blur behavior, cleanup, and accessible actions/labels.
- [x] 2.2 Create `src/app/todo.tsx` with safe-area responsive layout, add form, derived counts/filters, keyed `FlatList`, notices/live announcements, and best-effort `LayoutAnimation` for toggle/delete.
- [x] 2.3 Modify `src/components/app-tabs.tsx` to register the distinct `todo` route while retaining Home and Explore unchanged.

## Phase 3: Cleanup and Verification

- [x] 3.1 Remove stale timers/focus handles and confirm no pre-hydration writes, hidden-task loss, or out-of-order persistence remains.
- [x] 3.2 Run `.\\node_modules\\.bin\\tsc.cmd --noEmit` (automated behavioral runner unavailable; record that limitation).
- [ ] 3.3 Manually verify all spec scenarios: blank/trimmed add, counts and filters, relaunch/malformed/read/write failures, edit/delete confirmation, animation fallback, navigation, compact layout, keyboard/focus, and accessibility actions on Android, iOS, and web.
