#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const integrationDir = path.resolve(scriptDir, "..");
const powerDir = path.join(integrationDir, "gsd-core-power");
const errors = [];

function fail(message) {
  errors.push(message);
}

function readJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (error) {
    fail(`Cannot parse ${path.relative(integrationDir, filePath)}: ${error.message}`);
    return null;
  }
}

const manifestPath = path.join(powerDir, "plugin.json");
const manifest = readJson(manifestPath);

if (manifest) {
  if (manifest.$schema !== "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json") {
    fail("plugin.json must declare the Agent Plugins 1.0.0 schema.");
  }
  if (manifest.name !== "gsd-core-kiro") {
    fail('plugin.json name must be "gsd-core-kiro".');
  }
  if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(manifest.version ?? "")) {
    fail("plugin.json version must be valid semver.");
  }
  if (typeof manifest.description !== "string" || manifest.description.trim() === "") {
    fail("plugin.json description is required.");
  }
  if (!manifest.author || typeof manifest.author.name !== "string" || !manifest.author.name.trim()) {
    fail("plugin.json author.name is required.");
  }
  if (!Array.isArray(manifest.keywords) || manifest.keywords.length === 0 ||
      manifest.keywords.some((item) => typeof item !== "string" || !item.trim())) {
    fail("plugin.json keywords must be a non-empty array of non-empty strings.");
  }
}

const templateDir = path.join(integrationDir, "project-template");
const workspaceMcpPath = path.join(templateDir, ".kiro", "settings", "mcp.json");
const workspaceMcp = readJson(workspaceMcpPath);
if (workspaceMcp) {
  const server = workspaceMcp.mcpServers?.["gsd-core"];
  if (!server || server.command !== "node" || server.disabled !== false) {
    fail("Workspace mcp.json must declare an enabled gsd-core server launched with node.");
  }
  if (!Array.isArray(server?.args) || server.args.length !== 1 ||
      !server.args[0].endsWith("/.kiro/scripts/gsd-mcp-server.mjs") ||
      !server.args[0].startsWith("<ABSOLUTE_PROJECT_PATH>/")) {
    fail("Workspace mcp.json must use the documented absolute project path placeholder.");
  }
  if (!Array.isArray(server?.autoApprove) || server.autoApprove.length !== 0) {
    fail("Workspace MCP autoApprove must remain empty for initial safety.");
  }
}

const launcherPath = path.join(templateDir, ".kiro", "scripts", "gsd-mcp-server.mjs");
if (!fs.existsSync(launcherPath)) fail("Workspace MCP launcher is missing.");

const skillsDir = path.join(powerDir, "skills");
let skillCount = 0;

function walkSkills(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const skillFile = path.join(fullPath, "SKILL.md");
      if (fs.existsSync(skillFile)) validateSkill(fullPath, skillFile);
      else walkSkills(fullPath);
    }
  }
}

function validateSkill(skillDir, skillFile) {
  skillCount += 1;
  const folderName = path.basename(skillDir);
  const content = fs.readFileSync(skillFile, "utf8");
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);

  if (!match) {
    fail(`${path.relative(integrationDir, skillFile)} is missing YAML frontmatter.`);
    return;
  }

  const frontmatter = match[1];
  const name = frontmatter.match(/^name:\s*([^\r\n]+)\s*$/m)?.[1]?.trim();
  const description = frontmatter.match(/^description:\s*(.+?)\s*$/m)?.[1]?.trim();

  if (!name) fail(`${folderName}/SKILL.md is missing a single-line name field.`);
  if (!description) fail(`${folderName}/SKILL.md is missing a single-line description field.`);
  if (name && name !== folderName) {
    fail(`${folderName}/SKILL.md name must match its directory name (found "${name}").`);
  }
  if (name && !/^[a-z0-9-]{1,64}$/.test(name)) {
    fail(`${folderName}/SKILL.md name must be lowercase kebab-case, max 64 characters.`);
  }
  if (description && description.length > 1024) {
    fail(`${folderName}/SKILL.md description exceeds 1024 characters.`);
  }
  if (content.slice(match[0].length).trim() === "") {
    fail(`${folderName}/SKILL.md has no instruction body.`);
  }
}

walkSkills(skillsDir);

if (skillCount === 0) fail("No Agent Skills found under gsd-core-power/skills/.");

if (errors.length > 0) {
  console.error("Kiro Power validation failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log("Kiro Power validation passed.");
  console.log(`- Manifest: ${path.relative(integrationDir, manifestPath)}`);
  console.log(`- Agent Skills: ${skillCount}`);
  console.log("- Workspace MCP template: valid");
  console.log("- Runtime integration: not tested by this validator");
}
