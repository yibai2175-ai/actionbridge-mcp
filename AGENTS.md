# ActionBridge MCP — Repository Rules (`AGENTS.md`)

## 1. Architecture & Key Paths
- `server.js`: Streamable HTTP `/mcp` server (22 tools), OAuth 2.1 / RFC 9728 endpoints, and `/playground` / `/showcase` / `/claim` routes.
- `src/client.js` -> `public/client.bundle.js`: Frontend bundle built via Bun (`npm run build`).
- `bin/actionbridge-lint.mjs` & `lib/`: Deterministic schema/lint helpers.
- `server.json`, `.mcp.json`, `glama.json`: MCP registry & connector manifests.
- `firestore.rules` & `firebase-blueprint.json`: Firestore security rules and data model.

## 2. Verification Commands (Required Before Commit/Deploy)
- Unit & physics tests: `npm test` (`node --test test/server.test.mjs test/lab-physics.test.mjs`) — must pass 100%.
- Lint self-test: `npm run lint` (`node bin/actionbridge-lint.mjs --self-test`).
- Client bundle (when `src/` changes): `npm run build`.
- Live endpoint check after deploy: verify `OPTIONS /mcp` (`204` + CORS `Access-Control-Expose-Headers`), `GET /.well-known/oauth-protected-resource` (`200`), and self-audit token budget (`0` buried normative clauses).

## 3. Non-Negotiable Invariants
1. **Zero Unintended Manifest Diff**: Keep `server.json` at `0`-byte diff unless explicitly publishing a new MCP Registry version.
2. **Schema Token Budget**: Keep the 22-tool `tools/list` schema compact with `0` buried normative clauses (`buriedClauses: 0`).
3. **Security Rules Gate**: Never edit or deploy `firestore.rules` without auditing to score `>= 4` first.
4. **No Stale Monthly Copy & Privacy Hygiene**: Never reintroduce retired monthly subscription links/wording or expose private local paths, credentials, or personal identifying details in code, tests, or docs.
