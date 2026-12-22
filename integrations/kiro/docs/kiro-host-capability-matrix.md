# Kiro Host Capability Assessment

**Assessment date:** 2026-12-22  
**Evidence policy:** Official Kiro documentation only. A capability is marked documented only where the cited Kiro source explicitly describes it. This is a product-surface assessment, not yet an SDK-compatible descriptor.

## Scope

This integration targets **Kiro IDE desktop only**. Kiro CLI, Web, and Mobile are explicitly out of scope for this phase. Kiro's product-wide feature matrix is useful background, but only IDE behavior is relevant to acceptance; a capability being available in another Kiro surface does not count as an IDE test.

## Capability evidence

| GSD Host-Integration axis / point | Assessment | Evidence and implication |
|---|---|---|
| Embedding mode | Declarative Power packaging is documented; public in-process extension API for Powers is not established | Powers use Agent Plugins manifests, skills, MCP, and Kiro-specific files. Do not claim an imperative SDK adapter. |
| Command surface | Skill-based invocation documented | Skills can be invoked by slash name; argument substitution is CLI-only according to the skills documentation. Avoid depending on CLI-only argument substitution for IDE parity. |
| Dispatch | Named custom-agent subagents and parallel execution documented | Kiro documents explicit/automatic subagent invocation and isolated contexts. |
| Nested dispatch / maximum depth | Not established by reviewed official sources | Treat nesting depth as unknown. Do not map to GSD nested dispatch guarantees. |
| Background dispatch | Workflow/background behavior exists in some Kiro surfaces/configurations | Do not assume a GSD-compatible background dispatch lifecycle or durable result semantics without tests. |
| Subagent tools | Per-agent tool configuration documented | Tool access depends on each agent's `tools` and `permissions`; no blanket full-tool parity claim. |
| Model invocation | Host model selection exists; external Power-to-model invocation not established | ACP has session/model methods but ACP is a client-to-harness protocol, not a Power extension API. Do not set SDK `modelMode: active` based on ACP. |
| Hook bus | Kiro Hooks documented across IDE, CLI, Web | Hooks have Kiro-specific triggers/actions. Event names and payloads must be mapped individually; not equivalent to GSD's Claude hook dialect. |
| State I/O | Workspace file access documented | Kiro agent tools can access workspace files under permissions. Do not claim filesystem root confinement unless integration code enforces it. |
| Transport | Agent Plugins Power format and MCP are documented | MCP is the host-to-tool transport. ACP is the client-to-agent protocol; do not conflate the two. |
| Runtime | Kiro runs a unified harness, but Power package execution runtime is not established | No runtime enum value should be asserted for a Power itself. Scripts must declare their own runtime requirements. |
| Artifact surface | Agent Skills, custom agents, Steering, Hooks, MCP components documented | Power bundles skills and Kiro-specific `dev.kiro/` files. Workspace custom agents are a separate `.kiro/agents/` surface and need an explicit installation/projection step. |

## Surface-specific evidence

### Powers / Agent Plugins

Kiro recommends Agent Plugins for new Powers. A Power requires `plugin.json` and may include `skills/`, `mcp.json`, and `dev.kiro/`. CLI 3.9.0+ supports Agent Plugins 1.1 hooks when the manifest and component schemas match. Our initial package deliberately uses Agent Plugins 1.0.0 because it does not ship a hook component yet.

Sources:
- https://kiro.dev/docs/powers/create/
- https://kiro.dev/docs/powers/installation/

### Skills

A skill requires a directory containing `SKILL.md` with `name` and `description` frontmatter. The name must match the directory name and use lowercase letters, numbers, and hyphens (maximum 64 characters); description maximum is 1024 characters. Kiro loads metadata first and full instructions on activation.

Sources:
- https://kiro.dev/docs/cli/skills/
- https://kiro.dev/docs/skills/

### Custom agents and subagents

Kiro supports project-level custom agents in `.kiro/agents/`, and custom agents can be invoked as subagents. Subagents have isolated conversation context and configured tools/permissions. Kiro documents parallel execution. These facts are sufficient to prototype a role-to-agent projection, but not sufficient to claim GSD dispatch parity, nesting depth, or background lifecycle parity.

Sources:
- https://kiro.dev/docs/custom-agents/
- https://kiro.dev/docs/chat/subagents/
- https://kiro.dev/docs/cli/custom-agents/configuration-reference/

### Hooks

Kiro supports event-driven hooks and command/prompt actions. Hook triggers and event payloads differ from GSD's host dialects. Mapping must be event-by-event and tested; unsupported GSD guards must be omitted or represented as explicit instruction-level fallbacks, never silently marked as supported.

Source:
- https://kiro.dev/docs/hooks/

### ACP versus MCP

ACP connects an editor/client to the Kiro agent harness. MCP connects the Kiro harness to external tools and data. ACP is not evidence that a Power can call Kiro's model or register as an in-process plugin.

Source:
- https://kiro.dev/docs/acp/

## Integration decision

1. Keep the initial integration declarative and Power-based.
2. Use Agent Skills for user-facing workflow entry points.
3. Generate workspace custom-agent files only through a later explicit installer/projection step, with conflict detection and no overwrite by default.
4. Use MCP only when a concrete GSD engine operation needs a tool boundary.
5. Add hooks only after a trigger-by-trigger compatibility table and tests exist.
6. Treat nested dispatch, model invocation from the Power, and runtime identity as unknown until proven with authoritative docs and integration tests.

## Exit criteria before claiming GSD compatibility

- At least one workflow can read existing project context and create a documented artifact through Kiro.
- The same workflow passes on Kiro IDE and Kiro CLI if both are advertised as supported.
- Role delegation is tested with actual Kiro custom agents.
- Unsupported GSD features are surfaced as limitations, not silently skipped.
- All generated files are confined to a dedicated managed namespace and conflict behavior is tested.
- A Windows test run verifies paths, shell invocation, and quoting.
