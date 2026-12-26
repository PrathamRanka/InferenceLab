# UI and UX specification

## Experience goals

InferenceLab is a focused engineering workbench for learning how LLM inference systems behave. The interface should feel editorial and considered, but remain calm, precise, readable and quick to scan. Explanation and experimentation matter more than decoration.

## Shared application shell

- Persistent navigation connects Learn, GPU systems, Kernels, Serving and Optimization, with the Playground as the primary action.
- The active route is identified visually and with `aria-current`.
- Mobile navigation is keyboard-operable, exposes its expanded state and closes after navigation.
- A consistent footer provides route-level orientation and project links.
- All routes retain their existing URL paths and direct-load behavior.

## Visual system

The visual language pairs a warm paper canvas and ink-like typography with a restrained orange accent and muted green for explanatory/positive states. Surfaces use quiet borders, modest radii and low-elevation shadows. Typography uses Geist for interface and editorial copy, with Geist Mono for IDs, units, formulas and telemetry metadata.

Tokens for color, spacing, borders, radii and shadows are centralized in the application stylesheet. Use the same content width and responsive spacing rhythm across catalogue, lab and workbench routes. Avoid decorative gradients, excessive shadows and unnecessary ornament.

## Layout and hierarchy

- The overview introduces the product, then routes learners into topic areas and a featured experiment.
- Catalogue pages use a clear title/description introduction, path cards, searchable lesson lists and visible fidelity/status context.
- Lab workspaces prioritize objective, controls and results. Explanations, formulas, assumptions and challenges remain adjacent to the experiment they explain.
- Desktop can place controls and outputs side by side. At narrow widths, preserve task order and stack the layout without horizontal overflow.
- Serving and playground workspaces keep dense data grouped into labelled panels with consistent alignment.

## Interaction

Inputs have labels, units, current values and bounds. Prefer native controls unless custom controls materially improve clarity and accessibility. Run, Reset, Save, Export and Compare actions have distinct behavior. Show fidelity and preserve inputs after failure. Every visible action must work or explain why it is unavailable.

Use short transitions for hover, focus and page entry. Avoid animation that distracts from data or delays interaction. Respect `prefers-reduced-motion`.

## Loading, empty and error states

Use layout-matched skeletons for route loading. Empty states explain what is missing and how to create the first result. Errors use plain language, preserve user inputs where possible and expose a retry action when retry is meaningful. Avoid full-page spinners for local or component-level work.

## Charts and data

Label axes, units and series. Include a textual takeaway and accessible summary. Do not imply measured hardware performance from theoretical curves. Keep unlike units distinct and preserve fidelity labels near results.

## Accessibility and responsive behavior

Use semantic headings and landmarks, keyboard navigation, visible focus, descriptive control labels, sufficient contrast and reduced-motion support. No essential action may depend on hover. Review layouts at 360, 768, 1024 and wide desktop widths.

## Voice

Direct, curious and technically accurate. Explain acronyms on first use. Avoid hype, unexplained jargon and false certainty.
