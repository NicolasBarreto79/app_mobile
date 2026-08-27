# Delta for todo-persistence-practice

## ADDED Requirements

### Requirement: Task lifecycle and canonical state

The To-Do route MUST keep one canonical local task list, with a generated stable, unique ID per task and a list key derived from that ID.

#### Scenario: Add a trimmed task
- GIVEN the add field contains leading/trailing whitespace and non-empty text
- WHEN the user submits it
- THEN one task is appended with the trimmed title, a stable unique ID, and incomplete status

#### Scenario: Reject blank input
- GIVEN the add field contains only whitespace or is empty
- WHEN the user submits it
- THEN no task is added and the existing canonical list is unchanged

#### Scenario: Toggle completion and counts
- GIVEN a canonical list with completed and incomplete tasks
- WHEN the user toggles one task
- THEN only that task's completion changes, total count remains list length, and completed count is recomputed

### Requirement: Filtering without state loss

The route MUST derive visible tasks and counts from canonical state and support All, Active, and Completed filters without mutating or losing hidden tasks.

#### Scenario: Switch filters
- GIVEN tasks exist in both completion states
- WHEN the user selects All, Active, or Completed
- THEN the visible list contains exactly the matching tasks and canonical titles/statuses remain unchanged

### Requirement: Durable restoration and persistence

The route MUST hydrate from AsyncStorage before any write, persist the canonical list after each successful change, and recover safely from malformed or failed storage operations.

#### Scenario: Restore valid data after relaunch
- GIVEN storage contains valid task records
- WHEN the route mounts after relaunch
- THEN the records are validated, restored with IDs/statuses intact, and no pre-hydration write replaces them

#### Scenario: Handle malformed or read failure
- GIVEN storage is malformed or the read rejects
- WHEN hydration runs
- THEN the route starts with an empty canonical list, remains usable, and surfaces a non-blocking recovery signal

#### Scenario: Handle write failure
- GIVEN a task change occurs and the storage write rejects
- WHEN persistence runs
- THEN the UI retains the changed canonical state and surfaces a non-blocking error without crashing

### Requirement: Editing and confirmed deletion

The route MUST provide immediate long-press confirmation, immediate deletion on confirmation, cancel-preserving behavior, and double-tap inline editing with trimmed non-empty titles only.

#### Scenario: Confirm or cancel deletion
- GIVEN a visible task
- WHEN the user long-presses it
- THEN a confirmation alert opens immediately; confirming removes it immediately and canceling leaves it unchanged

#### Scenario: Edit a title
- GIVEN a visible task
- WHEN the user double-taps it and submits a title
- THEN inline editing starts; a trimmed non-empty title replaces the old title, while an empty/whitespace title is rejected and the old title remains

### Requirement: Feedback, navigation, and accessibility

The route SHOULD animate completion and deletion progressively when LayoutAnimation is available, MUST preserve Practice 01 on Home with a distinct To-Do tab, and MUST remain operable and readable on compact screens with accessible labels and actions.

#### Scenario: Progressive animation fallback
- GIVEN a completion toggle or confirmed deletion occurs
- WHEN LayoutAnimation is supported
- THEN the affected row transition animates without changing task semantics; otherwise the same state change completes without animation

#### Scenario: Preserve navigation and compact usability
- GIVEN the app opens its tab navigator on a compact device
- WHEN the user navigates and operates the To-Do controls
- THEN Practice 01 remains reachable on Home, To-Do is a distinct route, controls expose accessible names/actions, and content remains usable without clipping or overlap
