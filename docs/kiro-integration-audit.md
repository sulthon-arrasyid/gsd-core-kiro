# Kiro Integration Audit

- Status: Research complete; implementation design proposed
- Target repository: `sulthon-arrasyid/gsd-core-kiro`
- Working branch: `feature/kiro-runtime`
- Upstream: `open-gsd/gsd-core` (`next`)
- Audited upstream commit: `83604648bcfb09ff72c706d214ba37ced47e0df9`
- Upstream package version at audit: `1.25.0`

## Executive decision

Do not add Kiro as a first-party runtime inside GSD Core's installer or runtime registry.

The upstream project has an explicit standing decision in `.out-of-scope/kiro-runtime-in-core.md`: new first-party in-tree runtimes are not being accepted. The same decision explicitly permits an out-of-tree Kiro host integration through the Host-Integration SDK or a third-party runtime capability.

For this fork, implement Kiro support as an independently maintained integration package. Keep upstream core files unchanged. The integration should be consumable by Kiro using its native Agent Plugins / Powers packaging format.

## Verified upstream facts

1. The repository is active, public, MIT-licensed, and uses `next` as its default branch.
2. GSD exposes a public Host-Integration SDK from `@opengsd/gsd-core/sdk`.
3. The SDK exports capability negotiation, imperative/declarative adapters, model adapter, hook bus, state IO, and serialized handshake.
4. The host integration contract requires capability axes to be grounded in authoritative host documentation. Unknown capabilities must use fail-closed `undocumented` values.
5. GSD's own Kiro runtime proposal was declined as a first-party runtime, not as an external integration.
6. Existing upstream `skills/*/SKILL.md` files are not automatically Kiro-ready: several contain Claude-specific tool names, paths, command conventions, and runtime instructions (for example `~/.claude/gsd-core/workflows/*`).

## Verified Kiro capabilities

Based on official Kiro documentation reviewed on 2026-12-22:

- Kiro Powers use the Agent Plugins format and require a `plugin.json` manifest.
- A Power may bundle `skills/`, `mcp.json`, `dev.kiro/INSTRUCTIONS.md`, `dev.kiro/steering/`, and (on supported CLI versions) `hooks.json`.
- Kiro supports workspace and global Agent Skills using the Agent Skills `SKILL.md` format.
- Kiro supports custom agents under `.kiro/agents/`.
- Kiro supports MCP servers, hooks, steering, specs, and sub-agent delegation.
- Kiro IDE, CLI, Web, and Mobile share a unified agent harness, but feature availability and client behavior must still be checked individually.
- ACP is the documented protocol for clients that connect *to* the Kiro agent harness. It is not evidence of a public in-process extension API for a Power.

Official references:
- https://kiro.dev/docs/powers/create/
- https://kiro.dev/docs/powers/installation/
- https://kiro.dev/docs/cli/skills/
- https://kiro.dev/docs/custom-agents/
- https://kiro.dev/docs/hooks/
- https://kiro.dev/docs/mcp/
- https://kiro.dev/docs/acp/

## Architecture decision

### Preferred delivery: Kiro Power

Use a Kiro Power as the installable package and keep it under an integration-specific directory. This gives Kiro a native, supported package surface for skills, instructions, optional MCP tools, and optional hooks.

The Power should not pretend to be a native GSD runtime adapter inside the upstream installer.

### GSD engine integration

Evaluate two modes separately:

1. **Native skill projection (initial compatibility layer):** adapt GSD workflows and agent definitions into Kiro-compatible skills and custom agents. Preserve GSD's planning state and use the GSD CLI/tools where supported. Runtime-specific paths and tool names must be transformed explicitly.
2. **Host-Integration SDK (advanced mode):** use only if Kiro exposes and documents the primitives needed for the SDK's IDE profile. Do not claim active model invocation, an engine-owned hook bus, or sandboxed storage without authoritative evidence and working tests.

### Product Discovery extension

Keep Product Discovery as a separate module from GSD compatibility. It will add idea exploration, problem discovery, research synthesis, requirements engineering, and canonical product documentation without modifying GSD's upstream workflows.

## Compatibility risks to resolve

| Area | Risk | Required treatment |
|---|---|---|
| Skills | Upstream skill bodies contain Claude-specific paths and tools | Add deterministic conversion and golden tests |
| Agents | Upstream agent frontmatter/tool names may not match Kiro's custom-agent schema | Implement explicit converter and validate emitted JSON/Markdown |
| Dispatch | GSD assumes host subagent behavior and tool availability | Map to documented Kiro sub-agent behavior; fail closed when unknown |
| Hooks | GSD lifecycle events do not map 1:1 to Kiro hook triggers | Map only documented events; omit unsupported guards or provide instruction fallback |
| State | GSD writes `.planning/` and config files | Keep project-root confinement and preserve user data |
| Commands | Kiro invokes skills by slash command; it does not use GSD's Claude command files directly | Emit Agent Skills with Kiro-compatible instructions |
| Windows | User's primary development environment is Windows | Test PowerShell paths, quoting, and installer behavior |
| Upstream drift | GSD changes frequently | Pin a compatible upstream version/commit and add a sync procedure |

## Proposed implementation sequence

1. Confirm target surfaces: Kiro IDE only, or Kiro IDE plus Kiro CLI.
2. Create the Kiro Power package skeleton under `integrations/kiro/`.
3. Implement a read-only audit/doctor command to detect Node, GSD version, workspace, and existing `.kiro/` files.
4. Implement non-destructive installation into a dedicated managed namespace.
5. Convert a small representative set of skills and agents first; do not bulk-convert all workflows before proving parity.
6. Add golden tests for frontmatter, paths, tool references, and emitted artifacts.
7. Add GSD workflow coverage tests for discovery, planning, execution, and verification.
8. Add Product Discovery as a separate Power/skill group after core compatibility is stable.

## Non-goals

- Do not modify upstream core runtime registries or `bin/install.js` to add `--kiro`.
- Do not overwrite existing user-owned `.kiro/` configuration.
- Do not claim full GSD parity until workflows have passed integration tests.
- Do not silently translate unsupported host capabilities into optimistic values.
