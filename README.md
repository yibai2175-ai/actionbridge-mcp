# ActionBridge MCP

Migrate retired **Custom GPT Actions** and personal **Gemini Gems** into 2026-compliant **OAuth 2.1 Remote MCP Servers**, portable **`SKILL.md`** bundles, and standalone **BYOK Client Portals**.

- **Live Web Workbench (Cloud Run):** https://actionbridge-mcp-hf3mflzhvq-de.a.run.app
- **Live 1080p Video Showcase:** https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/showcase
- **Order Claim & License Vault:** https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/claim
- **GitHub Repository:** https://github.com/yibai2175-ai/actionbridge-mcp
- **RFC 9728 Metadata:** https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/.well-known/oauth-protected-resource

![ActionBridge MCP Demo](docs/actionbridge_demo.gif)

---

## Why ActionBridge?

- Consumer Custom GPTs were retired on **Dec 11, 2026** (Enterprise/FedRAMP cutoff: **Feb 28, 2027**), and personal Gemini Gems were removed on **Dec 17, 2026** (Workspace transitions begin **March 2027**).
- Native platform transitions strip external **OpenAPI Custom Actions** and break external `chatgpt.com/g/` share links.
- 2026 ChatGPT Connectors, Claude Custom Connectors, and Cursor require **Streamable HTTP (`/mcp`) + OAuth 2.1 (PKCE S256 + RFC 9728 Metadata)** and reject static `X-API-Key` / `Bearer` headers.

---

## Open-Source CLI Linter (Offline & Local, MIT)

Run a deterministic **8-check** MCP + OAuth 2.1 compliance audit on any OpenAPI 3.x JSON/YAML spec offline (zero network calls):

```bash
git clone https://github.com/yibai2175-ai/actionbridge-mcp
cd actionbridge-mcp
npm install
node bin/actionbridge-lint.mjs --self-test
node bin/actionbridge-lint.mjs ./your-gpt-openapi.json --title "My Assistant"
```

The deterministic analyzer ([`lib/diagnose.mjs`](lib/diagnose.mjs)) evaluates:
1. `RETIRED_HOST_LINK` — Detects `chatgpt.com/g/` and `gemini.google.com/gem` host lock-in.
2. `OPENAPI_PRESENT` / `OPENAPI_VALID` — Validates OpenAPI 3.x JSON and YAML specifications.
3. `HTTPS_UPSTREAM` — Enforces public `https://` upstream URLs and blocks loopback/private RFC1918/metadata IPs (`isSafePublicHttpsUrl`).
4. `STATIC_API_KEY_BLOCKER` — Flags static `apiKey` / `Bearer` security schemes rejected by 2026 remote MCP connectors.
5. `OPERATION_IDS` — Verifies or deterministically synthesizes MCP tool names from OpenAPI routes.
6. `MCP_ANNOTATIONS` — Infers `readOnlyHint`, `destructiveHint`, `idempotentHint`, and `openWorldHint` safety hints.
7. `SKILL_INSTRUCTIONS` — Audits assistant instructions for vendor-locked tool references and builds portable `SKILL.md` frontmatter.
8. `OAUTH_DISCOVERY` — Highlights missing RFC 9728 `/.well-known/oauth-protected-resource` and PKCE S256 metadata.

---

## Server-Verified BYOK & `/api/bridges` Architecture

1. **Free 30-Second Compliance Diagnostic (`POST /api/diagnose`)**  
   Zero-login audit returning a readiness score, extracted MCP tool definitions with safety hints, and a 14-line `SKILL.md` preview.

2. **Server-Verified Bridge Persistence & Publishing (`POST /api/bridges`, `POST /api/bridges/:bridgeId/publish`)**  
   Authenticated via Google Sign-In (Firebase Auth Bearer ID token). The Express backend re-runs `diagnoseMigration` and `isSafePublicHttpsUrl` checks server-side, computes a user-scoped slug (`<base>-<sha256_uid_8>`), and executes Firestore transactions (`actionbridge-db`) via Firebase Admin SDK to enforce ownership, active license entitlements, and plan bridge quotas. Direct client `create`/`update` writes on `/bridges` and all client writes on `/entitlements`, `/gumroad_sales`, and `/custom_orders` are denied in `firestore.rules`.

3. **Self-Serve Gumroad Claim Vault & Licensing (`POST /api/claim/verify`, `POST /api/license/verify`, `/claim`)**  
   Verifies Gumroad orders by `Sale ID + Checkout Email` or `License Key` server-side (`https://api.gumroad.com/v2/licenses/verify` + webhook-synced `gumroad_sales`), activates `entitlements/{uid}` for Pass/Pro plans, issues short-lived HMAC-signed ZIP downloads (`GET /api/claim/download`), and accepts custom brief submissions (`POST /api/claim/custom-brief`).

4. **Portable `SKILL.md` + Cloudflare Worker OAuth 2.1 Exporter (`POST /api/export-bundle`)**  
   Generates `SKILL.md`, `.mcp.json`, and a ready-to-deploy `@cloudflare/workers-oauth-provider` TypeScript Worker (`cloudflare-worker/package.json`, `cloudflare-worker/wrangler.toml`, `cloudflare-worker/src/index.ts`) implementing Streamable HTTP `/mcp` and `/.well-known/oauth-protected-resource`.

5. **Zero-Key-Storage BYOK Client Portals (`/p/:slug`, `GET /api/portal/:slug`, `POST /api/portal/:slug/tool`)**  
   Replaces retired external share URLs with a standalone visitor interface. End users supply their own OpenAI (`gpt-4o-mini` / `gpt-4o`) or Google Gemini (`gemini-2.5-flash`) API key strictly in browser memory (direct browser-to-provider inference; zero server key storage, zero token markup), paired with an SSRF-validated tool execution endpoint when the owner's portal and entitlement are active.

6. **Streamable HTTP Remote MCP (`GET/POST /mcp/:slug`)**  
   Managed JSON-RPC endpoint (`protocolVersion: "2026-06-18"`) supporting `initialize`, `notifications/initialized`, `ping`, `tools/list`, `prompts/list`, `prompts/get`, and `tools/call` for Pro plan holders, gated by server-side `verifyOwnerServingAllowance`.

---

## Local Development

Copy the Firebase config template before running the full web workbench locally (`firebase-applet-config.json` is gitignored so real project API keys are never committed):

```bash
cp firebase-applet-config.example.json firebase-applet-config.json
# Fill in your Firebase Web App credentials inside firebase-applet-config.json

npm install
npm run build   # Bundles src/client.js -> public/client.bundle.js via Bun
npm run lint    # Runs node bin/actionbridge-lint.mjs --self-test
npm start       # Starts Express server (127.0.0.1:8080 locally, 0.0.0.0:$PORT on Cloud Run)
```

---

## Licensing & Support

- **Built by:** ActionBridge Labs (`yibai2175@gmail.com`)
- **Open-Source License:** MIT License for the CLI linter and starter templates.
- **Live Links & Storefront:**
  - **Live Workbench:** https://actionbridge-mcp-hf3mflzhvq-de.a.run.app
  - **1080p Showcase:** https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/showcase
  - **Order Claim & License Activation Vault:** https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/claim
  - **Migration & BYOK Portal Pass ($29 one-time):** https://yibai4.gumroad.com/l/axmezq
  - **Hosted Remote MCP Pro ($19/month):** https://yibai4.gumroad.com/l/yjrbd

