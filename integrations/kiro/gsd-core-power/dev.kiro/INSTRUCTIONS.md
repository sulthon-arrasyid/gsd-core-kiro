# GSD Core for Kiro

This Power is an experimental integration for **Kiro IDE desktop only**. Kiro CLI, Web, and Mobile are not supported targets in this phase.

It is designed to progressively expose GSD's structured development methods through Kiro-native Agent Skills. It is not yet a complete port of GSD Core's runtime, installer, agent dispatch, lifecycle hooks, or model routing.

## Operating principles

1. Be explicit about whether a workflow is implemented, experimental, or not supported.
2. Never claim that a GSD workflow ran unless its required steps and outputs were actually completed.
3. Preserve the user's existing project files. Inspect before writing and ask before replacing conflicting files.
4. Keep planning artifacts in the project's agreed planning directory. Do not assume a path if the project has configured another one.
5. Do not infer Kiro capabilities from Claude Code, OpenCode, Codex, or another host.
6. Prefer read-only inspection before proposing changes.
7. If a workflow requires an unavailable GSD CLI or host capability, stop and explain the missing dependency rather than simulating success.

## Current capability

The initial package includes a skill-discovery smoke test only. It does not yet execute GSD's new-project, discuss-phase, plan-phase, or execute-phase workflows.
