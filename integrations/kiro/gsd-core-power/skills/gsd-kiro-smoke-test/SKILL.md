---
name: gsd-kiro-smoke-test
description: Verify that the GSD Core for Kiro Power is installed and its bundled skill is available. Use when testing the Kiro integration, checking Power activation, or diagnosing whether the GSD Kiro skill package is loaded.
---

# GSD Kiro integration smoke test

This skill validates only that the Kiro Power and this skill are discoverable. It does not claim that GSD Core's orchestration engine is connected.

## Procedure

1. Confirm that this skill was invoked by its exact name: `gsd-kiro-smoke-test`.
2. Read the Power overview at `dev.kiro/INSTRUCTIONS.md` if it is available in the installed Power context.
3. Report the package identity as `gsd-core-kiro` and its current scaffold status as experimental.
4. State clearly that the following are not yet validated:
   - GSD CLI availability and version compatibility
   - GSD command/workflow execution
   - Sub-agent dispatch and nesting
   - Lifecycle hook parity
   - Model routing
   - Planning-state read/write compatibility
5. Do not create, modify, or delete project files during this smoke test.

## Expected result

Return a concise report with:

- **Skill discovery:** passed (this skill was invoked)
- **Power identity:** gsd-core-kiro
- **GSD engine integration:** not tested
- **Workflow parity:** not tested
- **Project files changed:** none

If the skill was invoked but the Power overview is unavailable, report that separately. Do not treat missing context as a successful full integration test.
