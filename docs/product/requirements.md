# Product requirements

Priority: P0 means release-critical, P1 means important follow-up, P2 means later.

| ID | Priority | Requirement | Acceptance |
|---|---|---|---|
| PR-001 | P0 | Stable navigation and page shell | All public routes share responsive navigation |
| PR-002 | P0 | Learning catalogue | Each lab has ID, topic, status and spec |
| PR-003 | P0 | Experiment selector | Selection changes controls and explanation |
| PR-004 | P1 | Search and filters | Search matches title, topic and tags |
| PR-005 | P1 | Local progress | Scope and persistence are clearly disclosed |
| LAB-001 | P0 | Validate experiment inputs | Invalid values produce actionable errors |
| LAB-002 | P0 | Show units and assumptions | Every output identifies units and fidelity |
| LAB-003 | P0 | Reset and presets | Reset restores published defaults |
| LAB-004 | P0 | Domain/UI separation | Formulas live in tested domain modules |
| LAB-005 | P1 | Compare runs | Inputs and outputs can be compared |
| LAB-006 | P1 | Export config | Export includes schema version and units |
| ACC-001 | P0 | Label estimates vs measurements | Estimates are never called benchmarks |
| ACC-002 | P0 | Show formulas | User can inspect calculation details |
| ACC-003 | P0 | Source hardware facts | Device facts include source and date |
| ENG-001 | P0 | CI checks | Lint, typecheck, tests and build block merge |
| ENG-002 | P0 | Test calculations | Boundaries and formula invariants are covered |
| ENG-003 | P1 | End-to-end smoke tests | Main routes and representative lab are exercised |

## Accessibility
All controls need visible labels and programmatic names. Keyboard focus must be visible. Status cannot rely on color alone. Charts need textual summaries. Respect reduced motion.
