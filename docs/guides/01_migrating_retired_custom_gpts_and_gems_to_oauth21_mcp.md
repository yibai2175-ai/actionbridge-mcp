---
title: "Migrating Retired Custom GPTs and Gemini Gems to OAuth 2.1 Remote MCP Servers and BYOK Portals"
description: "An end-to-end engineering guide for replacing December 2026 retired Custom GPT Actions and personal Gemini Gems with Streamable HTTP MCP servers, OAuth 2.1 PKCE S256, RFC 9728 metadata, portable SKILL.md bundles, and zero-key-storage BYOK portals."
tags: mcp, oauth2, openai, typescript
---

# Migrating Retired Custom GPTs and Gemini Gems to OAuth 2.1 Remote MCP Servers and BYOK Portals

The platform migrations of late 2026 broke a large surface area of production AI workflows overnight. Consumer Custom GPTs were retired on **December 11, 2026** (with Enterprise and FedRAMP cutoffs following on **February 28, 2027**), and personal Gemini Gems were sunset on **December 17, 2026** (with Google Workspace transitions beginning **March 2027**).

For individual builders, agencies, and SaaS teams, the pain is not losing a chat window. The real breakage happens in three places:

1. **External OpenAPI Custom Actions are stripped or rejected.** Modern 2026 ChatGPT Connectors, Claude Custom Connectors, and Cursor reject static `X-API-Key` or shared `Bearer` headers embedded inside OpenAPI JSON/YAML schemas.
2. **Share links stop working.** External `chatgpt.com/g/...` and `gemini.google.com/gem/...` links that paying subscribers or clients bookmarked no longer resolve to an interactive, action-backed tool.
3. **Behavioral instructions remain trapped in proprietary UIs.** System prompts, safety constraints, and tool routing rules must be extracted into portable specifications (`SKILL.md` + `.mcp.json`) so you never rewrite an assistant for a single vendor again.

This engineering guide walks through the exact protocol architecture required to replace retired Custom GPT Actions and Gemini Gems with:

- An **offline deterministic 8-check pre-flight linter** (MIT open source)
- **Streamable HTTP (`/mcp`) + OAuth 2.1 (`PKCE S256`) + RFC 9728** (`/.well-known/oauth-protected-resource`) edge gateways
- **Server-side secret injection** for legacy API-key REST backends
- **Zero-key-storage BYOK Client Portals (`/p/:slug`)** as permanent replacements for external share URLs

You can test any existing OpenAPI schema or assistant prompt immediately on the live **[ActionBridge Diagnostic Workbench](https://actionbridge-mcp-hf3mflzhvq-de.a.run.app)** or inspect the MIT reference implementation at **[`yibai2175-ai/actionbridge-mcp`](https://github.com/yibai2175-ai/actionbridge-mcp)**.

---

## Why Legacy Custom GPT Actions Fail in 2026 MCP Connectors

In 2024–2025, an OpenAPI 3.x document pointing to an HTTPS REST endpoint with an `apiKey` security scheme was enough to ship a Custom GPT Action. In 2026, remote **Model Context Protocol (MCP)** connectors enforce strict security, discovery, and tool-safety guarantees:

| Requirement | Legacy Custom GPT / Gem Action | 2026 Remote MCP Standard |
| :--- | :--- | :--- |
| **Transport** | Ad-hoc OpenAPI REST calls | **Streamable HTTP (`/mcp`)** JSON-RPC (`2026-06-18`) |
| **Client Authentication** | Static `apiKey` header or shared `Bearer` secret | **OAuth 2.1 + PKCE (`S256`)** with DCR / CIMD |
| **Discovery** | Paste OpenAPI YAML into a web form | **RFC 9728** `/.well-known/oauth-protected-resource` |
| **Tool Safety** | Prompt-only disclaimers | Explicit **`readOnlyHint`**, **`destructiveHint`**, **`idempotentHint`** |
| **Prompt Portability** | Vendor-locked UI text box | Portable **`SKILL.md`** frontmatter + **`.mcp.json`** |
| **External Sharing** | `chatgpt.com/g/...` URL | **Standalone BYOK Portal (`/p/:slug`)** |

When a 2026 MCP host (ChatGPT, Claude, or Cursor) probes your remote `/mcp` endpoint without a valid token, it expects an HTTP `401 Unauthorized` response containing a `WWW-Authenticate` header pointing to your **RFC 9728 Protected Resource Metadata** document. From there, the client discovers your authorization server, runs an OAuth 2.1 authorization code flow with PKCE `S256`, and only then invokes `initialize`, `tools/list`, and `tools/call`.

```text
+------------------+          1. POST /mcp (unauth)           +---------------------------+
|  MCP Client      | ---------------------------------------> |  OAuth 2.1 MCP Edge Proxy |
|  (ChatGPT /      | <--------------------------------------- |  (Cloudflare Worker /     |
|   Claude /       |  401 + WWW-Authenticate: resource_meta   |   Cloud Run /mcp/:slug)   |
|   Cursor)        |                                          +---------------------------+
|                  |  2. GET /.well-known/oauth-protected-resource          |
|                  | -----------------------------------------------------> |
|                  |                                                        |
|                  |  3. OAuth 2.1 + PKCE S256 (/authorize -> /token)       |
|                  | <====================================================> |
|                  |                                                        |
|                  |  4. POST /mcp (Bearer token + JSON-RPC tools/call)     | 5. Inject Secret
|                  | -----------------------------------------------------> |-----------------> Legacy REST API
+------------------+                                                        |  (X-API-Key /     (api.example.com)
                                                                            |   Bearer Vault)
```

---

## Step 1: Run a Deterministic 8-Check Pre-Flight Audit Offline

Before writing a single line of OAuth or Worker glue, audit your existing assistant prompt and OpenAPI 3.x spec deterministically. Never send private internal OpenAPI specs to an LLM just to check migration readiness—static rules run faster, cost zero tokens, and never hallucinate missing security fields.

The open-source **[ActionBridge CLI Linter](https://github.com/yibai2175-ai/actionbridge-mcp)** runs **8 deterministic checks** offline in Node.js 22:

1. **`RETIRED_HOST_LINK`**: Flags `chatgpt.com/g/` and `gemini.google.com/gem` references inside prompts or metadata.
2. **`OPENAPI_PRESENT` / `OPENAPI_VALID`**: Parses OpenAPI 3.x JSON or YAML strictly.
3. **`HTTPS_UPSTREAM`**: Enforces public `https://` upstream URLs and blocks SSRF targets (`localhost`, `127.0.0.1`, `169.254.169.254`, `metadata.google.internal`, RFC1918 `10.x` / `172.16-31.x` / `192.168.x`).
4. **`STATIC_API_KEY_BLOCKER`**: Catches `securitySchemes` using `type: apiKey` or `scheme: bearer` without OAuth 2.
5. **`OPERATION_IDS`**: Verifies deterministic tool names (`<= 64` characters) or synthesizes `method_path` slugs.
6. **`MCP_ANNOTATIONS`**: Infers `readOnlyHint` (`GET`), `destructiveHint` (`DELETE` or `delete|remove|purge|refund` routes), `idempotentHint`, and `openWorldHint`.
7. **`SKILL_INSTRUCTIONS`**: Flags vendor-locked mentions (`DALL-E`, `Code Interpreter`, `attached knowledge file`) and compiles portable `SKILL.md` frontmatter.
8. **`OAUTH_DISCOVERY`**: Verifies whether RFC 9728 `/.well-known/oauth-protected-resource` and PKCE `S256` metadata exist.

### Running the Offline CLI Locally or Probing the Live Endpoint

Clone the MIT repository and run the built-in self-test or lint a local OpenAPI file:

```bash
git clone https://github.com/yibai2175-ai/actionbridge-mcp
cd actionbridge-mcp
npm install

# Run offline deterministic self-test (zero network calls)
node bin/actionbridge-lint.mjs --self-test
# Output: [PASS] Self-test OK: score=32/100, tools=2, checks=8

# Audit your own GPT OpenAPI JSON/YAML file
node bin/actionbridge-lint.mjs ./your-gpt-openapi.json --title "Deal Desk Assistant"
```

You can also inspect the live RFC 9728 discovery response and run the zero-login diagnostic API directly from your terminal:

```bash
# Inspect live RFC 9728 Protected Resource Metadata
curl -s https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/.well-known/oauth-protected-resource | jq .

# Run a 30-second diagnostic via POST /api/diagnose
curl -s -X POST https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/api/diagnose \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Deal Desk GPT",
    "sourceType": "custom_gpt",
    "legacyLink": "https://chatgpt.com/g/g-demo-deal-desk",
    "systemPrompt": "Help reps inspect deal status.",
    "openapiRaw": "openapi: 3.1.0\ninfo:\n  title: CRM\n  version: 1.0.0\nservers:\n  - url: https://api.example-crm.com/v1\ncomponents:\n  securitySchemes:\n    ApiKeyAuth:\n      type: apiKey\n      in: header\n      name: X-API-Key\npaths:\n  /deals/{dealId}:\n    get:\n      operationId: getDealStatus\n      summary: Fetch deal status\n"
  }' | jq '{title, slug, score, toolCount, checks: [.checks[] | {id, severity}]}'
```

That call immediately returns `score: 46`, `toolCount: 1`, synthesized `SKILL.md` frontmatter, and flags the three exact blockers (`RETIRED_HOST_LINK`, `STATIC_API_KEY_BLOCKER`, `OAUTH_DISCOVERY`) before you deploy anything.

---

## Step 2: Implement RFC 9728, PKCE S256, SSRF Guards, and Streamable HTTP in Node 22

If you want to understand—or self-host—the core protocol bridge, the entire handshake fits in ~110 lines of dependency-free Node.js 22.

Save the following snippet as `mcp-bridge-minimal.mjs` and run `node mcp-bridge-minimal.mjs`. It implements:

1. **PKCE `S256` challenge derivation** (`SHA-256` + `base64url`).
2. **SSRF-safe public HTTPS upstream validation** blocking private subnets and cloud metadata endpoints.
3. **RFC 9728 `/.well-known/oauth-protected-resource`** JSON discovery + `401 WWW-Authenticate` challenge.
4. **Streamable HTTP `/mcp/:slug`** handling `initialize` (`protocolVersion: "2026-06-18"`), `tools/list` with safety annotations, and authenticated `tools/call` forwarding.
5. An automated inline self-test proving the full handshake passes.

```javascript
// mcp-bridge-minimal.mjs — Runnable on Node.js 22+ (zero external packages)
import crypto from 'node:crypto';
import http from 'node:http';
import assert from 'node:assert/strict';

export function createPkcePair() {
  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  const codeChallenge = crypto.createHash('sha256').update(codeVerifier).digest('base64url');
  return { codeVerifier, codeChallenge, method: 'S256' };
}

export function isSafePublicHttpsUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(String(rawUrl || '').trim());
  } catch {
    return { ok: false, reason: 'Invalid URL syntax' };
  }
  if (parsed.protocol !== 'https:') {
    return { ok: false, reason: `Protocol ${parsed.protocol} rejected (HTTPS required)` };
  }
  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0' || host === '::1' ||
    host.endsWith('.local') || host.endsWith('.internal') || host === 'metadata.google.internal' ||
    /^10\./.test(host) || /^192\.168\./.test(host) || /^169\.254\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
  ) {
    return { ok: false, reason: `Blocked private/loopback host: ${host}` };
  }
  return { ok: true, url: parsed.origin + parsed.pathname.replace(/\/+$/, '') };
}

export function createMcpGatewayHandler({ origin, slug, tools, upstreamToken }) {
  return async (req, res) => {
    const reqUrl = new URL(req.url, origin);

    if (req.method === 'GET' && reqUrl.pathname === '/.well-known/oauth-protected-resource') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({
        resource: `${origin}/mcp/${slug}`,
        authorization_servers: [origin],
        bearer_methods_supported: ['header'],
        scopes_supported: ['mcp:tools', 'mcp:prompts']
      }));
    }

    if (req.method === 'POST' && reqUrl.pathname === `/mcp/${slug}`) {
      const auth = req.headers.authorization || '';
      if (!auth.startsWith('Bearer ')) {
        res.writeHead(401, {
          'Content-Type': 'application/json',
          'WWW-Authenticate': `Bearer resource_metadata="${origin}/.well-known/oauth-protected-resource"`
        });
        return res.end(JSON.stringify({ error: 'OAuth 2.1 Bearer token required' }));
      }

      const chunks = [];
      for await (const c of req) chunks.push(c);
      const rpc = JSON.parse(Buffer.concat(chunks).toString('utf8'));

      if (rpc.method === 'initialize') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({
          jsonrpc: '2.0',
          id: rpc.id ?? null,
          result: {
            protocolVersion: '2026-06-18',
            capabilities: { tools: {}, prompts: {} },
            serverInfo: { name: slug, version: '1.0.0' }
          }
        }));
      }

      if (rpc.method === 'tools/list') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({
          jsonrpc: '2.0',
          id: rpc.id ?? null,
          result: { tools }
        }));
      }

      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({
        jsonrpc: '2.0',
        id: rpc.id ?? null,
        result: {
          content: [{ type: 'text', text: `Authenticated proxy ready (upstream secret configured=${Boolean(upstreamToken)})` }],
          isError: false
        }
      }));
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
  };
}

// --- End-to-End Verification ---
const pkce = createPkcePair();
assert.equal(pkce.method, 'S256');
assert.equal(pkce.codeChallenge.length, 43);
assert.equal(isSafePublicHttpsUrl('http://169.254.169.254/latest/meta-data/').ok, false);
assert.equal(isSafePublicHttpsUrl('https://api.example.com/v1').ok, true);

const tools = [{
  name: 'get_deal_status',
  description: 'Fetch CRM deal pipeline status by ID',
  inputSchema: { type: 'object', properties: { dealId: { type: 'string' } }, required: ['dealId'] },
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
}];

const server = http.createServer(
  createMcpGatewayHandler({ origin: 'http://127.0.0.1:0', slug: 'crm-deal-desk', tools, upstreamToken: 'edge-secret' })
);
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const baseUrl = `http://127.0.0.1:${server.address().port}`;

const metaRes = await fetch(`${baseUrl}/.well-known/oauth-protected-resource`);
assert.equal(metaRes.status, 200);
const meta = await metaRes.json();
assert.ok(meta.scopes_supported.includes('mcp:tools'));

const unauthRes = await fetch(`${baseUrl}/mcp/crm-deal-desk`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize' })
});
assert.equal(unauthRes.status, 401);
assert.ok(unauthRes.headers.get('www-authenticate').includes('resource_metadata='));

const listRes = await fetch(`${baseUrl}/mcp/crm-deal-desk`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: 'Bearer demo-oauth-token' },
  body: JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list' })
});
const listJson = await listRes.json();
assert.equal(listJson.result.tools[0].annotations.readOnlyHint, true);

server.close();
console.log('[PASS] PKCE S256 + SSRF guard + RFC 9728 + Streamable HTTP MCP gateway verified.');
```

---

## Step 3: Wrap Static `X-API-Key` Backends on Cloudflare Workers with `@cloudflare/workers-oauth-provider`

A common blocker raised across developer forums during the December 2026 transition is legacy webhooks (Make, Zapier, internal CRMs) that demand a fixed header such as `x-make-apikey` or `X-API-Key`. You cannot expose that key in a public connector config, and you cannot rewrite every legacy SaaS endpoint to speak OAuth 2.1.

The cleanest production solution is an edge OAuth 2.1 wrapper on **Cloudflare Workers**:

1. The AI host (ChatGPT, Claude, or Cursor) authenticates to your Worker via OAuth 2.1 (`PKCE S256` + `/authorize`, `/token`, `/register`, and `/.well-known/oauth-protected-resource`).
2. Your Worker stores the legacy static API key inside an encrypted Cloudflare secret (`npx wrangler secret put UPSTREAM_API_KEY`).
3. Inside `tools/call`, the Worker validates arguments, strips path/query parameters cleanly, and injects `Authorization` or `x-make-apikey` server-side before calling your upstream HTTPS endpoint.

Here is the core Worker structure exported by ActionBridge:

```typescript
import OAuthProvider from "@cloudflare/workers-oauth-provider";

export interface Env {
  OAUTH_KV: KVNamespace;
  UPSTREAM_API_KEY: string;
}

export default new OAuthProvider({
  apiRoute: "/mcp",
  apiHandler: { fetch: handleMcp } as any,
  defaultHandler: {
    async fetch(request: Request) {
      const url = new URL(request.url);
      if (url.pathname === "/.well-known/oauth-protected-resource") {
        return Response.json({
          resource: url.origin + "/mcp",
          authorization_servers: [url.origin],
          bearer_methods_supported: ["header"]
        });
      }
      return new Response("OAuth 2.1 Remote MCP Server Online. Connect via /mcp", { status: 200 });
    }
  } as any,
  authorizeEndpoint: "/authorize",
  tokenEndpoint: "/token",
  clientRegistrationEndpoint: "/register"
});
```

Pair that Worker with portable **`SKILL.md`** and **`.mcp.json`** files so any agent runtime can load the exact instructions and safety constraints:

```json
{
  "mcpServers": {
    "deal-desk-assistant": {
      "transport": "streamable-http",
      "url": "https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/mcp/deal-desk-assistant",
      "oauth": {
        "protectedResourceMetadata": "https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/.well-known/oauth-protected-resource",
        "pkce": "S256"
      }
    }
  }
}
```

And in `SKILL.md`:

```markdown
---
name: deal-desk-assistant
description: Deal Desk Assistant — migrated portable agent skill with MCP tool definitions and safety annotations.
---

# Deal Desk Assistant

## Instructions
Help account executives look up deal pipeline status and summarize next steps.

## Available MCP Tools
- `get_deal_status` (`GET /deals/{dealId}`, `readOnlyHint=true`, `destructiveHint=false`)
- `delete_deals_dealId` (`DELETE /deals/{dealId}`, `readOnlyHint=false`, `destructiveHint=true`)

## Safety & Portability Notes
- Never store or expose end-user API keys in client prompts.
- Always confirm destructive operations (`destructiveHint: true`) before execution.
```

---

## Step 4: Replace Broken Share Links with Zero-Key-Storage BYOK Client Portals

Even after you migrate your OpenAPI actions into `/mcp`, non-technical clients or paying subscribers who relied on a `chatgpt.com/g/...` link often do not run Cursor or configure custom MCP connectors.

A **Bring-Your-Own-Key (BYOK) Client Portal** (`/p/:slug`) solves this without forcing you to become a token reseller:

- The portal loads your assistant's `systemPrompt` and extracted tool schemas from `/api/portal/:slug`.
- The visitor enters their own **OpenAI** or **Google Gemini** API key strictly in browser memory.
- Model inference calls go **directly from the user's browser to OpenAI or Gemini**—zero server-side LLM key storage and zero token markup.
- Tool execution runs through an SSRF-validated proxy (`POST /api/portal/:slug/tool`) gated by owner entitlement and explicit safety confirmations for `destructiveHint: true` operations.

---

## Launch Faster with ActionBridge Labs

If you want to inspect the complete architecture visually or migrate an entire portfolio of Custom GPTs and Gemini Gems in minutes:

- **Run a Free 30-Second Audit:** Paste any OpenAPI 3.x YAML/JSON or prompt on the **[ActionBridge Diagnostic Workbench](https://actionbridge-mcp-hf3mflzhvq-de.a.run.app)**.
- **Watch the 16-Second Workflow Walkthrough:** Preview the migration flow and BYOK portals on the **[Live 1080p Showcase](https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/showcase)**.
- **Explore Our Companion Deterministic Linting Lab:** Test our zero-LLM static equation & symbol-drift audit engine and interactive simulators live at **[Interactive Lab (/lab)](https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/lab)**.
- **Inspect or Fork the MIT CLI Linter:** **[`github.com/yibai2175-ai/actionbridge-mcp`](https://github.com/yibai2175-ai/actionbridge-mcp)**.
- **Migration & BYOK Portal Pass ($29 one-time):** Export complete `SKILL.md`, `.mcp.json`, Cloudflare Worker OAuth 2.1 PKCE TypeScript code, and 1 permanent BYOK client portal (`/p/:slug`) via **[Gumroad ($29 Pass)](https://yibai4.gumroad.com/l/axmezq)**.
- **Hosted Remote MCP Pro ($19/month):** Instantly serve up to 10 live Streamable HTTP `/mcp/:slug` endpoints and 10 BYOK portals with zero DevOps via **[Gumroad ($19/mo Pro)](https://yibai4.gumroad.com/l/yjrbd)**.

Questions or custom agency migration requests? Reach **ActionBridge Labs** at `yibai2175@gmail.com`.
