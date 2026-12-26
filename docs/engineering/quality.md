# Quality strategy

## Required merge checks
Install from lockfile; run lint, typecheck, unit tests and production build; inspect changed routes at mobile and desktop widths; check browser console; verify no inert controls and no planned feature presented as available.

## Test pyramid
- Domain unit tests: formulas, validation, deterministic seeds, event ordering and invariants.
- Component tests: labels, state transitions, validation and reset.
- End-to-end smoke tests: navigation, experiment selection, input changes and result rendering.
- Manual exploratory tests: responsive layout, accessibility and educational clarity.

## Numerical tests
Test zero, minimum, maximum and invalid values. Add invariants such as memory increasing with context length and bit width. Include hand-calculated examples.

## Accessibility
Check keyboard-only operation, focus order, accessible names, error announcements, contrast, reduced motion and chart alternatives.

## Release gates
Do not merge knowingly broken checks. If a check cannot run, state that in the PR. Code inspection is not a passing test.
