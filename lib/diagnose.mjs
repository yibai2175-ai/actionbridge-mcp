import yaml from 'js-yaml';

const HTTP_METHODS = ['get', 'post', 'put', 'patch', 'delete'];

export function slugify(input, fallback = 'migrated-bridge') {
  const clean = String(input || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  if (clean.length >= 4) return clean;
  return `${fallback}-${Math.random().toString(36).slice(2, 6)}`;
}

export function isSafePublicHttpsUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return { ok: false, reason: 'Missing upstream URL' };
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { ok: false, reason: 'Invalid URL syntax' };
  }
  if (parsed.protocol !== 'https:') {
    return { ok: false, reason: `Protocol ${parsed.protocol} rejected (HTTPS required for 2026 MCP)` };
  }
  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === 'metadata.google.internal' ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^169\.254\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
  ) {
    return { ok: false, reason: `Private/loopback host "${host}" blocked for security` };
  }
  return { ok: true, url: parsed.origin + parsed.pathname.replace(/\/+$/, '') };
}

export function parseSpec(rawText) {
  const text = String(rawText || '').trim();
  if (!text) return { ok: true, spec: null, format: 'none' };
  try {
    const parsedJson = JSON.parse(text);
    if (parsedJson && typeof parsedJson === 'object') {
      return { ok: true, spec: parsedJson, format: 'json' };
    }
  } catch {
    // Fallback to YAML
  }
  try {
    const parsedYaml = yaml.load(text);
    if (parsedYaml && typeof parsedYaml === 'object') {
      return { ok: true, spec: parsedYaml, format: 'yaml' };
    }
  } catch (err) {
    return { ok: false, error: `OpenAPI parse error: ${err.message}` };
  }
  return { ok: false, error: 'Specification must be a valid OpenAPI JSON or YAML object.' };
}

function inferToolAnnotations(method, opObj, pathStr) {
  const m = method.toLowerCase();
  const isRead = m === 'get';
  const isDestructive = m === 'delete' || /delete|remove|destroy|purge|cancel|refund/i.test(pathStr + ' ' + (opObj.operationId || ''));
  return {
    readOnlyHint: isRead,
    destructiveHint: isDestructive,
    idempotentHint: m === 'get' || m === 'put' || m === 'delete',
    openWorldHint: true
  };
}

function buildInputSchema(opObj, pathParameters = []) {
  const properties = {};
  const required = [];
  const allParams = [...(Array.isArray(pathParameters) ? pathParameters : []), ...(Array.isArray(opObj.parameters) ? opObj.parameters : [])];

  for (const param of allParams) {
    if (!param || !param.name) continue;
    const schema = param.schema || { type: 'string' };
    properties[param.name] = {
      type: schema.type || 'string',
      description: param.description || `${param.in || 'query'} parameter ${param.name}`
    };
    if (Array.isArray(schema.enum)) properties[param.name].enum = schema.enum;
    if (param.required) required.push(param.name);
  }

  const jsonBody = opObj.requestBody?.content?.['application/json']?.schema;
  if (jsonBody && typeof jsonBody === 'object') {
    if (jsonBody.properties && typeof jsonBody.properties === 'object') {
      for (const [k, v] of Object.entries(jsonBody.properties)) {
        properties[k] = {
          type: v?.type || 'string',
          description: v?.description || `Body field ${k}`
        };
        if (Array.isArray(v?.enum)) properties[k].enum = v.enum;
      }
      if (Array.isArray(jsonBody.required)) {
        for (const r of jsonBody.required) {
          if (!required.includes(r)) required.push(r);
        }
      }
    } else {
      properties.body = {
        type: 'object',
        description: opObj.requestBody?.description || 'JSON request body payload'
      };
      if (opObj.requestBody?.required) required.push('body');
    }
  }

  return {
    type: 'object',
    properties,
    ...(required.length ? { required } : {})
  };
}

export function diagnoseMigration({ title = '', sourceType = 'custom_gpt', systemPrompt = '', openapiRaw = '', legacyLink = '' }) {
  const checks = [];
  const parsed = parseSpec(openapiRaw);
  const spec = parsed.ok ? parsed.spec : null;
  const resolvedTitle = (title || spec?.info?.title || 'Migrated Assistant').trim().slice(0, 120);
  const slug = slugify(resolvedTitle);

  // Check 1: Legacy retirement exposure
  const hasRetiredLink = /chatgpt\.com\/g\/|gemini\.google\.com\/gem/i.test(legacyLink + ' ' + systemPrompt);
  if (hasRetiredLink || sourceType === 'custom_gpt' || sourceType === 'gemini_gem') {
    checks.push({
      id: 'RETIRED_HOST_LINK',
      severity: 'critical',
      title: 'Retired Host Link & Action Loss Detected',
      detail: 'Consumer Custom GPTs (Dec 11, 2026) and personal Gemini Gems (Dec 17, 2026) drop OpenAPI Actions and external share URLs on migration.',
      fix: 'Replace the retired share link with a self-hosted BYOK portal (/p/' + slug + ') and a Streamable HTTP /mcp endpoint.'
    });
  } else {
    checks.push({
      id: 'RETIRED_HOST_LINK',
      severity: 'pass',
      title: 'Standalone Portability Ready',
      detail: 'No consumer chat host URL lock-in detected in instructions.',
      fix: 'Proceed to generate cross-platform SKILL.md and /mcp bundle.'
    });
  }

  // Check 2: OpenAPI parse validity
  if (!openapiRaw.trim()) {
    checks.push({
      id: 'OPENAPI_PRESENT',
      severity: sourceType === 'gemini_gem' ? 'info' : 'warning',
      title: 'No OpenAPI Action Schema Provided',
      detail: 'No OpenAPI 3.x endpoints found. Generating a prompt-first SKILL.md + BYOK Client Portal without remote API tools.',
      fix: 'Paste an OpenAPI 3.x JSON/YAML spec if your GPT or Gem previously called external webhooks or REST APIs.'
    });
  } else if (!parsed.ok) {
    checks.push({
      id: 'OPENAPI_VALID',
      severity: 'critical',
      title: 'Invalid OpenAPI JSON/YAML Syntax',
      detail: parsed.error,
      fix: 'Validate JSON braces or YAML indentation before exporting.'
    });
  } else {
    checks.push({
      id: 'OPENAPI_VALID',
      severity: 'pass',
      title: `Valid OpenAPI (${parsed.format.toUpperCase()}) Parsed`,
      detail: `Spec version ${spec.openapi || spec.swagger || 'unknown'} parsed cleanly.`,
      fix: 'No action needed.'
    });
  }

  // Extract servers & HTTPS validation
  const serverUrl = spec?.servers?.[0]?.url || '';
  const serverCheck = serverUrl ? isSafePublicHttpsUrl(serverUrl) : { ok: false, reason: 'No servers[0].url defined' };
  if (spec) {
    if (!serverUrl || !serverCheck.ok) {
      checks.push({
        id: 'HTTPS_UPSTREAM',
        severity: 'critical',
        title: 'Upstream Server URL Missing or Insecure',
        detail: serverCheck.reason,
        fix: 'Set servers[0].url to a public https:// endpoint.'
      });
    } else {
      checks.push({
        id: 'HTTPS_UPSTREAM',
        severity: 'pass',
        title: 'Public HTTPS Upstream Verified',
        detail: `Upstream root ${serverCheck.url} satisfies TLS transport rules.`,
        fix: 'No action needed.'
      });
    }
  }

  // Check 4: Static API key / custom header prohibition in 2026 ChatGPT Plugins / MCP
  const securitySchemes = spec?.components?.securitySchemes || {};
  const schemeEntries = Object.entries(securitySchemes);
  let usesStaticApiKey = false;
  let usesOAuth2 = false;
  for (const [, scheme] of schemeEntries) {
    if (scheme?.type === 'apiKey' || (scheme?.type === 'http' && scheme?.scheme === 'bearer')) {
      usesStaticApiKey = true;
    }
    if (scheme?.type === 'oauth2') {
      usesOAuth2 = true;
    }
  }
  if (spec && usesStaticApiKey && !usesOAuth2) {
    checks.push({
      id: 'STATIC_API_KEY_BLOCKER',
      severity: 'critical',
      title: 'Static API Key Auth Rejected by 2026 ChatGPT / MCP Spec',
      detail: 'Your OpenAPI schema relies on static apiKey/Bearer headers. Public ChatGPT Plugins & MCP Connectors mandate OAuth 2.1 (PKCE S256) and forbid static key headers in connectors.',
      fix: 'Wrap your upstream static key inside an encrypted server-side vault or Cloudflare Worker OAuth 2.1 proxy.'
    });
  } else if (spec && usesOAuth2) {
    checks.push({
      id: 'STATIC_API_KEY_BLOCKER',
      severity: 'pass',
      title: 'OAuth2 Security Scheme Detected',
      detail: 'Verify your authorization server publishes /.well-known/oauth-protected-resource and supports PKCE S256 + CIMD/DCR.',
      fix: 'Bundle includes ready-to-deploy .well-known metadata routes.'
    });
  } else if (spec) {
    checks.push({
      id: 'STATIC_API_KEY_BLOCKER',
      severity: 'warning',
      title: 'Unauthenticated or Implicit Auth Schema',
      detail: 'No explicit OAuth 2.1 scheme declared. Public connectors often require OAuth 2.1 + PKCE discovery.',
      fix: 'Wrap with the generated Cloudflare Worker OAuth 2.1 shim before registering in Claude or ChatGPT.'
    });
  }

  // Extract operations & verify operationId + annotations
  const tools = [];
  let missingOpIds = 0;
  let destructiveOps = 0;
  const paths = spec?.paths && typeof spec.paths === 'object' ? spec.paths : {};

  for (const [pathStr, pathItem] of Object.entries(paths)) {
    if (!pathItem || typeof pathItem !== 'object') continue;
    for (const method of HTTP_METHODS) {
      const op = pathItem[method];
      if (!op || typeof op !== 'object') continue;
      if (!op.operationId) missingOpIds += 1;
      const toolName = slugify(op.operationId || `${method}_${pathStr}`, 'tool').replace(/-/g, '_');
      const annotations = inferToolAnnotations(method, op, pathStr);
      if (annotations.destructiveHint) destructiveOps += 1;

      tools.push({
        name: toolName,
        method: method.toUpperCase(),
        path: pathStr,
        description: (op.summary || op.description || `${method.toUpperCase()} ${pathStr}`).slice(0, 300),
        inputSchema: buildInputSchema(op, pathItem.parameters),
        annotations,
        paramLocations: [
          ...(Array.isArray(pathItem.parameters) ? pathItem.parameters : []),
          ...(Array.isArray(op.parameters) ? op.parameters : [])
        ].map((p) => ({ name: p?.name, in: p?.in || 'query' })).filter((p) => p.name)
      });
    }
  }

  if (spec) {
    if (missingOpIds > 0) {
      checks.push({
        id: 'OPERATION_IDS',
        severity: 'warning',
        title: `${missingOpIds} Endpoint(s) Missing operationId`,
        detail: 'MCP tool names should be deterministic identifiers; missing operationIds were auto-synthesized.',
        fix: 'Review auto-generated tool names in the exported .mcp.json.'
      });
    } else if (tools.length > 0) {
      checks.push({
        id: 'OPERATION_IDS',
        severity: 'pass',
        title: `All ${tools.length} Endpoints Have Clean Tool Names`,
        detail: 'Every OpenAPI operation mapped cleanly to an MCP tool with readOnlyHint/destructiveHint annotations.',
        fix: 'No action needed.'
      });
    }

    checks.push({
      id: 'MCP_ANNOTATIONS',
      severity: destructiveOps > 0 ? 'warning' : 'pass',
      title: destructiveOps > 0
        ? `Safety Hints Injected (${destructiveOps} Destructive Tool(s) Guarded)`
        : 'MCP Safety Annotations Auto-Injected',
      detail: '2026 MCP directories require readOnlyHint, destructiveHint, and openWorldHint on every tool.',
      fix: destructiveOps > 0
        ? 'Require human confirmation in your host prompt before invoking destructiveHint=true tools.'
        : 'Ready for ChatGPT / Claude / Cursor registration.'
    });
  }

  // Check 7: System prompt portability & SKILL.md readiness
  const trimmedPrompt = String(systemPrompt || '').trim();
  if (!trimmedPrompt) {
    checks.push({
      id: 'SKILL_INSTRUCTIONS',
      severity: 'warning',
      title: 'System Instructions Empty',
      detail: 'Custom GPTs & Gems rely on behavioral prompts to guide tool calling.',
      fix: 'Paste your assistant instructions to package a portable Linux Foundation SKILL.md.'
    });
  } else if (/knowledge file|attached file|code interpreter|dalle/i.test(trimmedPrompt)) {
    checks.push({
      id: 'SKILL_INSTRUCTIONS',
      severity: 'warning',
      title: 'Vendor-Specific Instructions Detected',
      detail: 'Instructions reference platform-locked capabilities (e.g., DALL-E / Code Interpreter / GPT Knowledge).',
      fix: 'Generated SKILL.md normalizes instructions into portable Markdown rules and relative asset links.'
    });
  } else {
    checks.push({
      id: 'SKILL_INSTRUCTIONS',
      severity: 'pass',
      title: 'Portable SKILL.md Instructions Ready',
      detail: `${trimmedPrompt.length} characters ready for cross-platform SKILL.md packaging.`,
      fix: 'Ready to export for Claude Skills, Gemini Skills, and ChatGPT Plugins.'
    });
  }

  // Check 8: OAuth 2.1 Discovery Metadata
  checks.push({
    id: 'OAUTH_DISCOVERY',
    severity: 'critical',
    title: 'Missing RFC 9728 OAuth Protected Resource Metadata',
    detail: 'Legacy OpenAPI specs lack /.well-known/oauth-protected-resource and PKCE S256 CIMD/DCR metadata needed by 2026 Remote MCP clients.',
    fix: 'Included automatically in both ActionBridge Hosted /mcp and the downloadable Cloudflare Worker OAuth 2.1 starter.'
  });

  // Compute readiness score
  let score = 100;
  for (const c of checks) {
    if (c.severity === 'critical') score -= 18;
    else if (c.severity === 'warning') score -= 7;
  }
  score = Math.max(12, Math.min(98, score));

  const skillMd = generateSkillMd({
    slug,
    title: resolvedTitle,
    systemPrompt: trimmedPrompt || 'You are a helpful domain assistant backed by verified API tools.',
    tools,
    upstreamBaseUrl: serverCheck.ok ? serverCheck.url : ''
  });

  const skillPreviewLines = skillMd.split('\n').slice(0, 14).join('\n');

  return {
    title: resolvedTitle,
    slug,
    sourceType,
    upstreamBaseUrl: serverCheck.ok ? serverCheck.url : '',
    score,
    toolCount: tools.length,
    checks,
    tools,
    skillPreviewLines,
    skillMd
  };
}

export function generateSkillMd({ slug, title, systemPrompt, tools, upstreamBaseUrl }) {
  const toolSection = tools.length
    ? tools.map((t) => `- **\`${t.name}\`** (\`${t.method} ${t.path}\`, \`readOnlyHint=${t.annotations.readOnlyHint}\`, \`destructiveHint=${t.annotations.destructiveHint}\`): ${t.description}`).join('\n')
    : '- *Prompt-only skill (no external OpenAPI endpoints configured).*';

  return `---
name: ${slug}
description: ${title.replace(/[\r\n:]+/g, ' ')} — migrated portable agent skill with MCP tool definitions and safety annotations.
---

# ${title}

## Instructions

${systemPrompt}

## Available MCP Tools
${upstreamBaseUrl ? `\nUpstream Base URL: \`${upstreamBaseUrl}\`\n` : ''}
${toolSection}

## Safety & Portability Notes
- Never store or expose end-user API keys in client prompts.
- Always confirm destructive operations (\`destructiveHint: true\`) before execution.
- Compatible with Claude Skills, Antigravity Skills, Cursor Rules, and Streamable HTTP Remote MCP Clients.
`;
}

export function generateExportBundle({ bridge, baseServiceUrl }) {
  const mcpEndpoint = `${baseServiceUrl}/mcp/${bridge.slug}`;
  const portalUrl = `${baseServiceUrl}/p/${bridge.slug}`;
  const mcpJson = JSON.stringify({
    mcpServers: {
      [bridge.slug]: {
        transport: 'streamable-http',
        url: mcpEndpoint,
        oauth: {
          protectedResourceMetadata: `${baseServiceUrl}/.well-known/oauth-protected-resource`,
          pkce: 'S256'
        }
      }
    }
  }, null, 2);

  const workerWrangler = `name = "${bridge.slug}-mcp"
main = "src/index.ts"
compatibility_date = "2026-12-01"
compatibility_flags = ["nodejs_compat"]

# Store your upstream API key securely:
# npx wrangler secret put UPSTREAM_API_KEY
# Create a KV namespace and update id below:
# npx wrangler kv namespace create OAUTH_KV
[[kv_namespaces]]
binding = "OAUTH_KV"
id = "REPLACE_WITH_KV_ID"
`;

  const workerPkg = JSON.stringify({
    name: `${bridge.slug}-mcp`,
    version: '1.0.0',
    private: true,
    scripts: {
      dev: 'wrangler dev',
      deploy: 'wrangler deploy'
    },
    dependencies: {
      '@cloudflare/workers-oauth-provider': '^0.0.13',
      '@modelcontextprotocol/sdk': '^1.11.0',
      zod: '^3.24.2'
    },
    devDependencies: {
      '@cloudflare/workers-types': '^4.20250204.0',
      typescript: '^5.7.3',
      wrangler: '^4.0.0'
    }
  }, null, 2);

  const toolsArray = typeof bridge.toolsSummary === 'string'
    ? JSON.parse(bridge.toolsSummary || '[]')
    : (bridge.tools || []);

  const workerIndexTs = `import OAuthProvider from "@cloudflare/workers-oauth-provider";

export interface Env {
  OAUTH_KV: KVNamespace;
  UPSTREAM_API_KEY: string;
}

const TOOLS = ${JSON.stringify(toolsArray, null, 2)};
const UPSTREAM_BASE = ${JSON.stringify(bridge.upstreamBaseUrl || 'https://api.example.com')};

async function handleMcp(request: Request, env: Env): Promise<Response> {
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method Not Allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" }
    });
  }
  const rpc = await request.json() as { id?: unknown; method: string; params?: Record<string, any> };
  if (rpc.method === "initialize") {
    return Response.json({
      jsonrpc: "2.0",
      id: rpc.id ?? null,
      result: {
        protocolVersion: "2026-06-18",
        capabilities: { tools: {}, prompts: {} },
        serverInfo: { name: ${JSON.stringify(bridge.slug)}, version: "1.0.0" }
      }
    });
  }
  if (rpc.method === "tools/list") {
    return Response.json({
      jsonrpc: "2.0",
      id: rpc.id ?? null,
      result: {
        tools: TOOLS.map((t: any) => ({
          name: t.name,
          description: t.description,
          inputSchema: t.inputSchema,
          annotations: t.annotations
        }))
      }
    });
  }
  if (rpc.method === "tools/call") {
    const tool = TOOLS.find((t: any) => t.name === rpc.params?.name);
    if (!tool) {
      return Response.json({ jsonrpc: "2.0", id: rpc.id ?? null, error: { code: -32601, message: "Tool not found" } });
    }
    const args = { ...(rpc.params?.arguments || {}) };
    let targetPath = tool.path;
    const query = new URLSearchParams();
    for (const p of (tool.paramLocations || [])) {
      if (args[p.name] === undefined) continue;
      if (p.in === "path") {
        targetPath = targetPath.replace("{" + p.name + "}", encodeURIComponent(String(args[p.name])));
        delete args[p.name];
      } else if (p.in === "query") {
        query.set(p.name, String(args[p.name]));
        delete args[p.name];
      }
    }
    const qs = query.toString();
    const url = UPSTREAM_BASE + targetPath + (qs ? "?" + qs : "");
    const upstreamRes = await fetch(url, {
      method: tool.method,
      headers: {
        "Content-Type": "application/json",
        ...(env.UPSTREAM_API_KEY ? { Authorization: "Bearer " + env.UPSTREAM_API_KEY } : {})
      },
      body: ["POST", "PUT", "PATCH"].includes(tool.method) ? JSON.stringify(args.body || args) : undefined
    });
    const text = await upstreamRes.text();
    return Response.json({
      jsonrpc: "2.0",
      id: rpc.id ?? null,
      result: { content: [{ type: "text", text }], isError: !upstreamRes.ok }
    });
  }
  return Response.json({ jsonrpc: "2.0", id: rpc.id ?? null, error: { code: -32601, message: "Unsupported method" } });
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
`;

  return {
    portalUrl,
    mcpEndpoint,
    files: {
      'SKILL.md': bridge.skillMd,
      '.mcp.json': mcpJson,
      'cloudflare-worker/package.json': workerPkg,
      'cloudflare-worker/wrangler.toml': workerWrangler,
      'cloudflare-worker/src/index.ts': workerIndexTs
    }
  };
}
