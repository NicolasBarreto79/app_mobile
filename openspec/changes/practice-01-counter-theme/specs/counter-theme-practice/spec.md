# Counter and Theme Practice Specification

## Purpose

Define the Home-route practice screen that demonstrates bounded local counter state and explicit light/dark presentation on Expo 54, without persistence, navigation changes, or backend behavior.

## ADDED Requirements

### Requirement: Bounded counter controls

The Home screen MUST initialize a local count at 0, display it prominently, and expose +1 and Reset actions. +1 MUST increase the count by exactly one while the count is below 10; Reset MUST set it to 0.

#### Scenario: Initial state
- GIVEN the Home route is opened
- WHEN the screen renders
- THEN the displayed count is 0 and +1 is enabled
- AND Reset is available.

#### Scenario: Increment and reset
- GIVEN the count is between 0 and 9
- WHEN +1 is activated
- THEN the count increases by exactly one
- WHEN Reset is activated
- THEN the count becomes 0.

### Requirement: Maximum bound and defensive behavior

The counter MUST NOT exceed 10. At 10, +1 MUST be disabled both visually and semantically, and the screen MUST show a visible limit notice. The update handler MUST defensively ignore increment requests received while at or above 10, including repeated or programmatic activation. Reset MUST remain usable at the bound.

#### Scenario: Reaching the maximum
- GIVEN the count is 9
- WHEN +1 is activated
- THEN the count becomes 10, +1 becomes disabled, and the limit notice is visible.

#### Scenario: Disabled increment
- GIVEN the count is 10
- WHEN +1 is pressed or its handler is invoked
- THEN the count remains 10 and no additional increment occurs
- AND Reset can still return the count to 0.

### Requirement: Explicit theme presentation

The screen MUST initialize in light theme and provide a theme toggle that switches between light and dark locally. Each theme MUST apply consistently to the screen background, typography, and counter card, with readable contrast.

#### Scenario: Toggle theme
- GIVEN the screen is in light theme
- WHEN the theme toggle is activated
- THEN the screen switches to dark theme tokens across background, text, and card
- AND activating it again restores light theme.

### Requirement: Typed theme-style boundary

A typed `useThemeStyles()` hook MUST own theme-dependent style values and expose a stable typed return shape for the screen. The Home component MUST consume that boundary rather than duplicating light/dark style branching; the hook MUST support both theme variants.

#### Scenario: Theme style consumption
- GIVEN either supported theme is active
- WHEN the Home screen renders
- THEN all theme-dependent surfaces resolve from the typed hook
- AND no untyped or ad hoc theme branch is required in the component.

### Requirement: Cross-platform press feedback and semantics

+1, Reset, and theme toggle MUST use Pressable interactions with a distinct pressed visual state on iOS and Android. The disabled +1 state MUST expose disabled semantics and suppress pressed feedback. Controls MUST have accessible labels/roles that describe their action, and the count/limit notice MUST be readable by assistive technologies.

#### Scenario: Press and accessibility states
- GIVEN an enabled control is touched
- WHEN it is pressed
- THEN a visible pressed-state treatment appears and the action executes once
- GIVEN +1 is at 10
- THEN it is announced as disabled and does not present enabled pressed feedback.

### Requirement: Compact responsive layout

The Home screen MUST respect safe-area insets, keep the count and controls centered and readable, allow notice text to wrap, and avoid clipping or overlap on compact iPhone and Android phone dimensions.

#### Scenario: Compact viewport
- GIVEN a small phone viewport and either theme
- WHEN the screen renders
- THEN content remains within safe areas, controls remain operable, and text remains visible without horizontal clipping.

## Affected surfaces

- Home route composition and local state: `src/app/index.tsx`.
- Typed theme-style boundary: `src/hooks/use-theme-styles.ts`.
