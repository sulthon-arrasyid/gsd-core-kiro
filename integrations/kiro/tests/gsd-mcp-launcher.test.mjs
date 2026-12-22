import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { resolveProjectRoot } from "../project-template/.kiro/scripts/gsd-mcp-server.mjs";

test("resolveProjectRoot resolves two levels above the launcher directory", () => {
  const root = path.resolve("/tmp/kiro workspace/project");
  const launcher = path.join(root, ".kiro", "scripts", "gsd-mcp-server.mjs");
  assert.equal(resolveProjectRoot(pathToFileURL(launcher).href), root);
});

test("resolveProjectRoot is independent of the caller current working directory", () => {
  const root = path.resolve("/tmp/another project");
  const launcher = path.join(root, ".kiro", "scripts", "gsd-mcp-server.mjs");
  const previousCwd = process.cwd();
  try {
    process.chdir(path.parse(previousCwd).root);
    assert.equal(resolveProjectRoot(pathToFileURL(launcher).href), root);
  } finally {
    process.chdir(previousCwd);
  }
});
