# GSD Core for Kiro

Experimental, out-of-tree Kiro integration for GSD Core.

> **Status:** scaffold only. This package does not yet provide full GSD workflow parity. Do not use it as a replacement for a supported GSD runtime.

## Package layout

- `gsd-core-power/` — installable Kiro Power using the Agent Plugins format.
- `scripts/validate-power.mjs` — dependency-free structural validation.
- `docs/kiro-integration-audit.md` — architecture decision and audit findings.

## Local installation

1. Open Kiro.
2. Open the Powers panel.
3. Choose **Add Custom Power** → **Import power from a folder**.
4. Select this directory:

   `integrations/kiro/gsd-core-power`

5. Invoke `/gsd-kiro-smoke-test` to verify that the Power's skill is discoverable.

This is only a packaging/discovery smoke test. It does not verify GSD engine dispatch, hooks, model routing, or end-to-end workflow compatibility.

## Validation

From the repository root, run:

```bash
node integrations/kiro/scripts/validate-power.mjs
```

The validator checks the Agent Plugins manifest and the bundled Agent Skills metadata. It does not contact Kiro or validate runtime behavior.

## Safety and scope

- All implementation work belongs on `feature/kiro-runtime`.
- Do not commit implementation changes directly to `next`.
- Do not merge this branch without an explicit review and approval.
- Do not overwrite existing `.kiro/` workspace configuration.
- Keep generated Kiro artifacts inside this integration package until a tested installer is designed.
- Treat unsupported Kiro capabilities as unavailable; never infer them from another host's behavior.

## Upstream relationship

GSD Core is consumed as an upstream dependency. This integration must remain out-of-tree and must not add a Kiro runtime branch to upstream `bin/install.js` or the first-party runtime registry.
