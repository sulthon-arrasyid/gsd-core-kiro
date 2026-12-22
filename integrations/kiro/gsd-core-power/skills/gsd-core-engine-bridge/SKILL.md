---
name: gsd-core-engine-bridge
description: Use the GSD Core engine exposed by this Power's MCP server to inspect GSD commands and planning state, invoke a documented GSD command, or read/write files under the GSD .planning directory. Use when a task explicitly needs GSD Core engine operations rather than only general planning advice.
---

# GSD Core engine bridge

Use this skill only when the GSD Core MCP server is connected and its tools are available in the current Kiro session.

## 1. Discover the bridge

1. Inspect the available MCP tool list for the tool whose original name is `gsd_invoke_command`.
2. Also locate `gsd_read_state` and `gsd_write_state`.
3. If one or more tools are absent, stop and report which tool is missing. Do not pretend to execute the GSD engine.
4. Do not guess Kiro's Power-specific tool namespace. Use the actual tool identifiers Kiro exposes.

## 2. Inspect before acting

- Use the GSD MCP resources catalog, if Kiro exposes it, to find the relevant workflow and reference documents.
- Read the relevant `.planning/` files with `gsd_read_state` before proposing edits to existing planning state.
- If the MCP server reports an unknown command or unavailable resource, stop and explain the limitation.

## 3. Invoke commands only with documented arguments

Call `gsd_invoke_command` only when the workflow instructions or GSD command documentation establish the exact values for:

- `family`
- `subcommand` (when required)
- `args` (positional arguments)

Do not invent command families or subcommands. Do not translate an unsupported workflow into an unrelated command.

A successful MCP tool response proves only that the command returned successfully. Inspect the output and expected artifacts before reporting that a workflow is complete.

## 4. State access and write safety

- Use `gsd_read_state` to read state files.
- Use `gsd_write_state` only for paths inside `.planning/`.
- Never try path traversal, absolute paths outside `.planning/`, or alternate project roots.
- Before writing, identify the exact target file and explain the intended change.
- Preserve existing content unless the workflow explicitly requires a complete replacement and the user has approved it.
- Never write credentials, secrets, or unrelated project files through the state bridge.

## 5. Report capability boundaries

Report separately:

- MCP server connection: connected / unavailable
- Command invocation: tested / not tested
- Planning state read: tested / not tested
- Planning state write: tested / not tested
- Agent dispatch, nested dispatch, lifecycle hooks, and model routing: not provided by these three MCP tools

Do not claim full GSD runtime parity from MCP connectivity alone.
