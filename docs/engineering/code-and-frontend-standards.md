# Code quality and frontend implementation standards

## Readability over cleverness

The codebase should be easy for a new engineer to read and safely modify.

- Prefer clear names and direct control flow.
- Keep functions short enough to understand, but do not split every expression into a helper.
- Do not create one-use helper functions, wrapper components, hooks, factories or abstractions without a concrete readability or reuse benefit.
- Avoid premature generic frameworks and configuration layers.
- Extract a helper when logic is reused, domain meaning deserves a name, or a function is genuinely too complex.
- Keep components cohesive. Split a component when it has distinct responsibilities or becomes difficult to reason about, not to satisfy an arbitrary line count.
- Avoid deeply nested ternaries and clever type gymnastics.
- Prefer explicit data structures and discriminated unions for meaningful domain variants.
- Avoid any, unsafe casts and duplicated sources of truth.
- Comments should explain why, constraints or non-obvious behavior, not narrate obvious code.
- Delete dead code only when it is clearly in scope; do not use feature work as an excuse for unrelated cleanup.

## React and Next.js

- Follow the repository's installed Next.js and React versions and existing App Router conventions.
- Prefer Server Components by default. Add a Client Component only when interaction, browser state or client APIs require it.
- Keep client boundaries as small as practical.
- Do not move domain calculations into client components just for convenience.
- Use semantic HTML and accessible labels.
- Keep state local to the component or feature that owns it. Avoid global state until a real cross-route need exists.
- Avoid effects for derived state and avoid syncing duplicated state.
- Use stable keys and handle asynchronous state transitions.
- Do not add a component library or state library without a documented need.

## Frontend skills and tools

When the execution harness provides relevant frontend/design skills, read and follow those skills before using the associated tool or workflow. For example, if a Figma skill is available and the task requires Figma operations, load the required skill first. If a UI implementation skill is available, use its guidance for the task.

Skills are optional capabilities of the execution environment, not runtime dependencies of the product. Do not add skill packages or assume a skill exists in every environment. If no relevant skill is available, follow this document and the existing codebase.

Use existing repository conventions and established project dependencies. Prefer existing primitives and utilities over introducing new ones. For UI work, inspect the current design system, tokens, components and page patterns before creating new ones.

## Styling

- Use the existing styling approach and design tokens.
- Avoid one-off magic values where a shared token already exists.
- Keep responsive behavior intentional.
- Respect reduced-motion settings.
- Do not add animation for decoration if it harms clarity or performance.
- Avoid inline styles unless values are genuinely dynamic.
- Keep visual hierarchy consistent with docs/design/ui-ux.md.

## Components and abstractions

Before creating a helper/component/hook, ask:

1. Is this logic used in more than one place?
2. Does the abstraction communicate a real domain concept?
3. Does it reduce complexity for callers?
4. Would a straightforward inline implementation be easier to read?

If the answer is no, keep the code local. Do not build generic component systems for a single lab before at least a second real use case exists.

## Dependencies

- Check whether the repository already has a suitable dependency.
- Prefer browser/platform APIs when they are sufficient and accessible.
- Avoid adding large dependencies for small tasks.
- Explain new dependencies in the PR and document why they are needed.
- Do not change package manager or lockfile strategy casually.

## Review expectations

Review for clarity, correctness, accessibility, unnecessary abstraction, duplicated state, hidden side effects, dead controls, unhandled errors and accidental scope expansion.
