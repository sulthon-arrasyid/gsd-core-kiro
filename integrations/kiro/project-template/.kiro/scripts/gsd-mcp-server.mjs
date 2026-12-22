#!/usr/bin/env node

import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const projectRoot = process.cwd();
const workspaceMcpConfig = path.join(projectRoot, ".kiro", "settings", "mcp.json");

if (!fs.existsSync(workspaceMcpConfig)) {
  console.error(
    "GSD MCP launcher stopped: current working directory does not contain .kiro/settings/mcp.json. " +
    "Open the project root in Kiro IDE and verify the workspace MCP configuration."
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
