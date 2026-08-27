# Proposal: Practice 02 Persistent To-Do

## Intent

Add a to-do practice demonstrating local list state, durable persistence, filtering, editing, and interaction feedback without replacing Practice 01.

## Scope

### In Scope
- Add trimmed, non-empty tasks with stable IDs in a `FlatList`.
- Toggle completion, show total/completed counts, and filter by All, Active, or Completed.
- Restore and automatically persist tasks with AsyncStorage.
- Confirm long-press deletion with an `Alert`.
- Start inline title editing on double tap and reject empty edited titles.
- Apply simple `LayoutAnimation` feedback to completion and deletion.
- Preserve Practice 01 on Home and expose To-Do as a distinct tab route.

### Out of Scope
- Backend sync, authentication, shared/global state, or Redux/MobX.
- Expo SDK upgrade or changes to Practice 01 behavior.

## Capabilities

### New Capabilities
- `todo-persistence-practice`: Task lifecycle, filtering, counts, resilient restoration, editing, confirmed deletion, and layout animation.

### Modified Capabilities
- None.

## Approach

Add an Expo Router `todo` route to the existing tabs. Keep task state local, use generated stable IDs, derive views from the canonical list, and delay persistence until restoration finishes. Install Expo SDK 54-compatible `@react-native-async-storage/async-storage` 2.2.0 with `npx expo install`.

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `src/app/todo.tsx` | New | To-Do route, local state, interactions, filtering, and persistence lifecycle. |
| `src/components/app-tabs.tsx` | Modified | Register the distinct To-Do tab while preserving Home. |
| `package.json`, `package-lock.json` | Modified | Add AsyncStorage through Expo dependency resolution. |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Initial persistence overwrites saved tasks | Medium | Persist only after restoration completes. |
| Rapid taps trigger unintended editing | Medium | Use a bounded double-tap detector and keep single-tap completion deterministic. |
| Malformed storage breaks startup | Low | Validate decoded task records and recover to an empty list. |
| Layout animation varies by platform | Low | Use progressive enhancement and enable Android support where required. |

## Rollback Plan

Remove the To-Do route and tab registration, uninstall AsyncStorage, and restore dependency manifests. Practice 01 data and behavior require no migration.

## Dependencies

- `@react-native-async-storage/async-storage` 2.2.0, supported by Expo SDK 54 and available in Expo Go.

## Success Criteria

- [ ] Tasks add only from trimmed non-empty input and retain stable list keys.
- [ ] Completion, counts, and all three filters remain consistent.
- [ ] Tasks restore after relaunch and subsequent changes persist automatically.
- [ ] Long press confirms deletion; double tap edits titles inline.
- [ ] Completion/deletion animate simply without blocking core behavior.
- [ ] Practice 01 remains accessible on Home and Expo 54 is unchanged.
