# Kiro IDE workspace template

This template connects the current Kiro IDE workspace to the published GSD Core MCP server.

## Install (Windows, macOS, Linux)

1. Open the project root in Kiro IDE.
2. Copy the template's `.kiro/settings/mcp.json` into the project's `.kiro/settings/mcp.json`.
3. Copy `.kiro/scripts/gsd-mcp-server.mjs` into the project's `.kiro/scripts/gsd-mcp-server.mjs`.
4. If either destination already exists, inspect and merge the configuration manually. Do not overwrite existing project configuration.
5. In the copied `.kiro/settings/mcp.json`, replace `<ABSOLUTE_PROJECT_PATH>` with the absolute path to this project. Use forward slashes in the path, including on Windows. Example: `C:/work/my-project/.kiro/scripts/gsd-mcp-server.mjs`.
6. Ensure Node.js 24 or newer and npm/npx are available in the environment used by Kiro IDE.
7. Enable MCP support in Kiro IDE. Save the MCP config; Kiro should reload the server.
8. In the MCP Servers view, verify that `gsd-core` connects and exposes `gsd_invoke_command`, `gsd_read_state`, and `gsd_write_state`.

**Important:** The launcher path in `args` must be absolute. Kiro IDE has had versions where relative MCP script paths resolved from the Kiro installation directory rather than the workspace. The launcher then derives the project root from its own file location and starts GSD with that root as its working directory.

## Why a launcher?

Kiro IDE's documented local MCP configuration supports `command`, `args`, and `env`, but does not document a `cwd` property. GSD's MCP server scopes planning-state access to its process working directory. This launcher explicitly starts the upstream server with the project root as its working directory.

## Notes

- The MCP server is fetched from npm at startup using `npx --yes @opengsd/gsd-core gsd-mcp-server`.
- The package is not vendored in this repository.
- The first launch requires network access and may take longer while npm downloads the package.
- Do not add MCP write tools to `autoApprove` during initial testing. Kiro should request approval for writes.
- The Power itself remains separate and can be installed through Kiro's Powers UI.
