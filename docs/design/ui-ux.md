# UI and UX specification

## Experience goals

A focused engineering workbench: calm, precise, readable and quick to scan. Explanation and experimentation matter more than decoration.

## Layout

Persistent navigation to Learn, Playground and docs. Catalogue pages group labs by domain and prerequisites. A lab workspace contains objective, concept, controls, results, explanation and challenges. Desktop may place controls and results side by side; mobile stacks them in task order.

## Visual system

The current dark palette and Geist typography are the baseline. Keep contrast strong, borders quiet and accents restrained. Use monospace for IDs, units, formulas and telemetry metadata. Never use color as the only state indicator.

## Interaction

Inputs have labels, units, current values and bounds. Prefer native controls unless custom controls materially improve clarity. Run, Reset and Compare have distinct behavior. Show fidelity. Provide loading, success, invalid and failure states. Preserve inputs after failure. Explain disabled actions. Never show placeholder metrics as real outputs.

## Charts

Label axes, units and series. Include a textual takeaway and accessible summary. Do not imply measured hardware performance from theoretical curves.

## Accessibility and responsive behavior

Semantic headings and landmarks; keyboard navigation; visible focus; reduced-motion support; adequate contrast; no hover-only essential interaction. Test at 360, 768, 1024 and wide desktop widths.

## Voice

Direct, curious and technically accurate. Explain acronyms on first use. Avoid hype, unexplained jargon and false certainty.
