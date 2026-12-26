# Frontend performance policy

## Current work

- Remove application dependencies with no current imports instead of carrying unused charting, graph, animation and state libraries into the web workspace.
- Keep the simulation and optimization calculations in framework-independent packages.
- Use a single shared registry and schema-driven playground controls rather than separate duplicated workbench implementations.
- Keep browser-only persistence and file handling inside user-triggered client workflows.

## Budgets to establish

The project has not yet captured stable production measurements. Do not claim a bundle, LCP, INP or memory budget is met until it is measured on a production build and a documented device/network profile.

Before v1, record:

- Initial route JavaScript transfer size for home, learning and playground.
- LCP and INP on a defined mid-range mobile profile.
- Layout shift and horizontal overflow at supported viewport sizes.
- Time to interactive for the learning catalogue and experiment workbench.
- Main-thread cost of the largest interactive experiments.

## Review checklist

- Avoid loading an experiment's heavy dependency before that experiment is selected.
- Keep interactive components scoped to the smallest practical client boundary.
- Avoid adding a charting or visualization library when native DOM/SVG and accessible tables are sufficient.
- Check production build output after dependency changes.
- Measure before adding memoization, workers or caching. Do not optimize based on guesswork.
