# Configuration and settings

## Principles

All user-adjustable experiment settings are visible, validated and documented. Distinguish product preferences, experiment parameters and environment variables. Do not show controls until they have real behavior.

## Product preferences

Potential future settings include theme, reduced motion, default units, formula display and learning progress. These are not all implemented; do not imply otherwise.

## Experiment settings

Each lab owns a parameter schema, defaults, bounds, units and presets. Validate at both UI and domain boundaries.

## Environment

Server/build configuration belongs in environment variables. Never expose secrets through public client variables. Maintain an example environment file with safe placeholders only.

## Current defaults

Memory calculator defaults live in its source component and simulation-core API. Serving simulation defaults and validation live in simulation-core. Record seed and workload parameters for reproducible runs.

## Change process

Update schema and default, tests and presets, lab specification and this document. Saved configs must migrate or fail with an actionable version error.
