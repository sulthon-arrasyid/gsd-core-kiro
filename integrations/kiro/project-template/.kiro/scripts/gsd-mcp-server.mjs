#!/usr/bin/env node

import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

/**
 * Resolve the project root from this launcher location, not process.cwd().
 * Kiro IDE's workspace stdio cwd behavior has varied across releases.
 */
export function resolveProjectRoot(scriptUrl = import.meta.url) {
  const scriptPath = fileURLToPath(scriptUrl);
  return path.resolve(path.dirname(scriptPath), "../..");
}

function main() {
  const projectRoot = resolveProjectRoot();
  const workspaceMcpConfig = path.join(projectRoot, ".kiro", "settings", "mcp.json");

  if (!fs.existsSync(workspaceMcpConfig)) {
    console.error(
      "GSD MCP launcher stopped: the project root inferred from this launcher does not contain .kiro/settings/mcp.json. " +
      "Check the absolute launcher path in the workspace MCP configuration."
    );
    process.exit(2);
  }

  const command = process.platform === "win32" ? "npx.cmd" : "npx";
  const child = spawn(
    command,
    ["--yes", "@opengsd/gsd-core", "gsd-mcp-server"],
    {
      cwd: projectRoot,
      stdio: "inherit",
      shell: process.platform === "win32"
    }
  );

  child.on("error", (error) => {
    console.error(`Unable to start GSD MCP server: ${error.message}`);
    process.exitCode = 1;
  });

  child.on("exit", (code, signal) => {
    if (signal) {
      process.kill(process.pid, signal);
      return;
    }
    process.exitCode = code ?? 1;
  });
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : "";
if (invokedPath && invokedPath === fileURLToPath(import.meta.url)) {
  main();
}
