# Design: Practice 02 Persistent To-Do

## Technical Approach

Add a separate Expo Router `todo` tab and keep Practice 01 unchanged on `index`. The route owns filter/input UI; a route-scoped hook owns the canonical task list and AsyncStorage lifecycle; a memoized row component owns tap/edit interaction. This separation keeps the route reviewable while avoiding global state or a new feature-layer convention.

Install the Expo-compatible dependency with:

```bash
npx expo install @react-native-async-storage/async-storage
```

## Architecture Decisions

| Decision | Choice | Alternatives / tradeoff | Rationale |
|---|---|---|---|
| File boundaries | Route + `use-persistent-todos` hook + memoized `todo-item` | One route is initially simpler but would mix persistence, validation, gestures, and layout | Three focused files match existing route/component/hook folders and keep state local to one mounted route. |
| Persistence | AsyncStorage envelope at `@demo-01/todos:v1`: `{ version: 1, tasks }` | Raw array is shorter but cannot evolve safely | Versioning makes unsupported data detectable; a hydration gate prevents an initial empty write. |
| IDs | `Date.now().toString(36)` plus a per-hook counter and random suffix, retried against current IDs | Index keys are unstable; UUID adds a dependency | IDs remain stable after creation/persistence and collision-checked without another package. |
| Derived data | `useMemo` from canonical `tasks` and `filter` | Storing filtered lists/counts duplicates state | Prevents hidden-task loss and keeps counts consistent. |
| Tap semantics | Delay the first title tap by 250 ms; a second tap on the same row cancels the pending toggle and begins edit | Immediate single tap makes double tap also toggle | Explicit timer/ref cleanup makes single and double tap mutually exclusive. Long press suppresses the following press. |
| Animation | Best-effort `LayoutAnimation.configureNext`, with guarded Android experimental enablement | Reanimated is installed but unnecessary | Native failure or unsupported web behavior becomes a no-op; mutations still complete. |

## Data Flow

```text
AsyncStorage -> validate envelope -> canonical tasks -> memoized counts/filter -> FlatList
                                      ^                              |
                                      | add/toggle/edit/delete ------+
                                      +-> serialized post-hydration writes
```

Hydration reads once. JSON parse failure, unsupported version, invalid record, or read rejection restores `[]`, marks hydration complete, and shows a non-blocking notice. A record is valid only when `id` and trimmed `title` are non-empty strings and `completed` is boolean. Writes start only after hydration and are chained through a promise ref so rapid updates cannot finish out of order. Write rejection keeps UI state and updates the notice; a later write remains possible.

Inline edit keeps `editingTaskId` and `draftTitle` in the row. Begin pre-fills and focuses; valid submit trims, updates canonical state, and exits; blank submit preserves the old title and stays in edit with validation feedback; Cancel or blur restores display without mutation. Confirmed long press uses `Alert.alert`; cancellation is inert.

## File Changes

| File | Action | Description |
|---|---|---|
| `src/app/todo.tsx` | Create | Safe-area layout, add form, counts, filters, responsive `FlatList`, notices. |
| `src/hooks/use-persistent-todos.ts` | Create | Types, validation, ID generation, mutations, hydration, serialized persistence. |
| `src/components/todo-item.tsx` | Create | Memoized row, tap disambiguation, inline edit, delete confirmation, accessibility actions. |
| `src/components/app-tabs.tsx` | Modify | Register `todo` while retaining Home and Explore. |
| `package.json`, `package-lock.json` | Modify | Add AsyncStorage 2.2.x through Expo install. |

## Interfaces / Contracts

```ts
type Todo = { id: string; title: string; completed: boolean };
type TodoFilter = 'all' | 'active' | 'completed';
type StoredTodosV1 = { version: 1; tasks: Todo[] };
```

`FlatList` uses `id` as `keyExtractor`, memoized visible data, stable callbacks, and `React.memo` rows. Layout uses `flex: 1`, safe-area/tab bottom padding, bounded centered content width, wrapping filter controls, 44-point minimum targets, accessible labels/state, live count/error announcements, and custom accessibility actions for toggle, edit, and delete so gestures are not the only path.

## Testing Strategy

| Layer | What to verify | Approach |
|---|---|---|
| Static | Strict types and imports | `./node_modules/.bin/tsc.cmd --noEmit` |
| Runtime | Add/toggle/filter/edit/delete, relaunch restore, malformed/read/write failure, rapid updates | Interactive Expo session with targeted AsyncStorage fault fixtures during verification. |
| Platforms | Compact layout, keyboard/focus, accessibility actions, animation/fallback | Android, iOS, and web manual matrix. |

No test runner is configured; adding one solely for small pure validators is out of scope. Keep validation/filter/ID helpers pure so tests can be added later.

## Threat Matrix

N/A — no shell, subprocess, VCS/PR automation, executable classification, or process-integration boundary. Adding an Expo Router screen is ordinary in-app navigation, not an external routing boundary.

## Migration / Rollout

No migration is required. The versioned key is new; rollback removes the tab/files/dependency without affecting Practice 01.

## Open Questions

None.
