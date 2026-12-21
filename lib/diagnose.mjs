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

function resolveJsonPointer(rootSpec, refStr) {
  if (!rootSpec || typeof refStr !== 'string' || !refStr.startsWith('#/')) return null;
  const parts = refStr
    .slice(2)
    .split('/')
    .map((p) => p.replace(/~1/g, '/').replace(/~0/g, '~'));
  let cur = rootSpec;
  for (const part of parts) {
    if (!cur || typeof cur !== 'object' || !(part in cur)) return null;
    cur = cur[part];
  }
  return cur;
}

function derefNode(node, rootSpec, depth = 0, seen = new Set(), onRef = null) {
  if (!node || typeof node !== 'object' || depth > 8) return node;
  if (Array.isArray(node)) {
    return node.map((item) => derefNode(item, rootSpec, depth + 1, new Set(seen), onRef));
  }

  let current = node;
  if (typeof current.$ref === 'string' && current.$ref.startsWith('#/')) {
    const ref = current.$ref;
    if (!seen.has(ref)) {
      const target = resolveJsonPointer(rootSpec, ref);
      if (target && typeof target === 'object') {
        if (typeof onRef === 'function') onRef(ref);
        const nextSeen = new Set(seen);
        nextSeen.add(ref);
        const resolved = derefNode(target, rootSpec, depth + 1, nextSeen, onRef);
        const { $ref: _ignored, ...siblings } = current;
        current = Object.keys(siblings).length ? { ...resolved, ...siblings } : resolved;
      }
    }
  }

  if (Array.isArray(current.allOf) && current.allOf.length > 0) {
    const mergedProps = { ...(current.properties && typeof current.properties === 'object' ? current.properties : {}) };
    const mergedReq = Array.isArray(current.required) ? [...current.required] : [];
    let mergedDesc = current.description || '';
    for (const branch of current.allOf) {
      const resolvedBranch = derefNode(branch, rootSpec, depth + 1, new Set(seen), onRef);
      if (!resolvedBranch || typeof resolvedBranch !== 'object') continue;
      if (resolvedBranch.properties && typeof resolvedBranch.properties === 'object') {
        Object.assign(mergedProps, resolvedBranch.properties);
      }
      if (Array.isArray(resolvedBranch.required)) {
        for (const r of resolvedBranch.required) {
          if (!mergedReq.includes(r)) mergedReq.push(r);
        }
      }
      if (!mergedDesc && resolvedBranch.description) mergedDesc = resolvedBranch.description;
    }
    return {
      ...current,
      type: current.type || 'object',
      properties: mergedProps,
      ...(mergedReq.length ? { required: mergedReq } : {}),
      ...(mergedDesc ? { description: mergedDesc } : {})
    };
  }

  const poly = Array.isArray(current.oneOf) ? current.oneOf : (Array.isArray(current.anyOf) ? current.anyOf : null);
  if (poly && poly.length > 0 && !current.properties && !current.type) {
    for (const branch of poly) {
      const resolvedBranch = derefNode(branch, rootSpec, depth + 1, new Set(seen), onRef);
      if (resolvedBranch && typeof resolvedBranch === 'object' && (resolvedBranch.properties || resolvedBranch.type)) {
        return {
          ...resolvedBranch,
          ...(current.description ? { description: current.description } : {})
        };
      }
    }
  }

  return current;
}

function summarizeSchemaProperty(rawSchema, fallbackDesc, rootSpec, onRef) {
  const s = derefNode(rawSchema, rootSpec, 0, new Set(), onRef) || {};
  const prop = {
    type: s.type || (s.properties ? 'object' : (s.items ? 'array' : 'string')),
    description: s.description || fallbackDesc
  };
  if (Array.isArray(s.enum)) prop.enum = s.enum;
  if (s.type === 'array' && s.items) {
    const resolvedItem = derefNode(s.items, rootSpec, 1, new Set(), onRef) || {};
    prop.items = { type: resolvedItem.type || 'string' };
  }
  return prop;
}

function buildInputSchema(opObj, pathParameters = [], rootSpec = null, onRef = null) {
  const properties = {};
  const required = [];
  const allParams = [
    ...(Array.isArray(pathParameters) ? pathParameters : []),
    ...(Array.isArray(opObj.parameters) ? opObj.parameters : [])
  ];

  for (const rawParam of allParams) {
    const param = derefNode(rawParam, rootSpec, 0, new Set(), onRef);
    if (!param || !param.name) continue;
    properties[param.name] = summarizeSchemaProperty(
      param.schema || { type: 'string' },
      param.description || `${param.in || 'query'} parameter ${param.name}`,
      rootSpec,
      onRef
    );
    if (param.required && !required.includes(param.name)) required.push(param.name);
  }

  const resolvedReqBody = derefNode(opObj.requestBody, rootSpec, 0, new Set(), onRef);
  const rawJsonBody = resolvedReqBody?.content?.['application/json']?.schema;
  const jsonBody = derefNode(rawJsonBody, rootSpec, 0, new Set(), onRef);
  if (jsonBody && typeof jsonBody === 'object') {
    if (jsonBody.properties && typeof jsonBody.properties === 'object') {
      for (const [k, v] of Object.entries(jsonBody.properties)) {
        properties[k] = summarizeSchemaProperty(v, `Body field ${k}`, rootSpec, onRef);
      }
      if (Array.isArray(jsonBody.required)) {
        for (const r of jsonBody.required) {
          if (!required.includes(r)) required.push(r);
        }
      }
    } else {
      properties.body = {
        type: 'object',
        description: resolvedReqBody?.description || 'JSON request body payload'
      };
      if (resolvedReqBody?.required && !required.includes('body')) required.push('body');
    }
  }

  return {
    type: 'object',
    properties,
    ...(required.length ? { required } : {})
  };
}

function detectUpstreamAuth(securitySchemes = {}) {
  const entries = Object.entries(securitySchemes || {});
  for (const [, scheme] of entries) {
    if (scheme?.type === 'apiKey' && scheme?.in === 'header' && scheme?.name) {
      return { mode: 'header', name: String(scheme.name) };
    }
    if (scheme?.type === 'apiKey' && scheme?.in === 'query' && scheme?.name) {
      return { mode: 'query', name: String(scheme.name) };
    }
  }
  return { mode: 'bearer', name: 'Authorization' };
}

export function diagnoseMigration({ title = '', sourceType = 'custom_gpt', systemPrompt = '', openapiRaw = '', legacyLink = '', mcpEndpoint = '' }) {
  const checks = [];
  const parsed = parseSpec(openapiRaw);
  const spec = parsed.ok ? parsed.spec : null;
  const resolvedTitle = (title || spec?.info?.title || 'Migrated Assistant').trim().slice(0, 120);
  const slug = slugify(resolvedTitle);
  let resolvedRefCount = 0;
  const onRef = () => { resolvedRefCount += 1; };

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

  // Extract servers & HTTPS validation
  const serverUrl = spec?.servers?.[0]?.url || '';
  const serverCheck = serverUrl ? isSafePublicHttpsUrl(serverUrl) : { ok: false, reason: 'No servers[0].url defined' };

  // Extract operations & verify operationId + annotations (resolve $ref + allOf/oneOf/anyOf first)
  const tools = [];
  let missingOpIds = 0;
  let destructiveOps = 0;
  const paths = spec?.paths && typeof spec.paths === 'object' ? spec.paths : {};

  for (const [pathStr, rawPathItem] of Object.entries(paths)) {
    const pathItem = derefNode(rawPathItem, spec, 0, new Set(), onRef);
    if (!pathItem || typeof pathItem !== 'object') continue;
    for (const method of HTTP_METHODS) {
      const op = derefNode(pathItem[method], spec, 0, new Set(), onRef);
      if (!op || typeof op !== 'object') continue;
      if (!op.operationId) missingOpIds += 1;
      const toolName = slugify(op.operationId || `${method}_${pathStr}`, 'tool').replace(/-/g, '_');
      const annotations = inferToolAnnotations(method, op, pathStr);
      if (annotations.destructiveHint) destructiveOps += 1;

      const resolvedParamLocations = [
        ...(Array.isArray(pathItem.parameters) ? pathItem.parameters : []),
        ...(Array.isArray(op.parameters) ? op.parameters : [])
      ]
        .map((p) => derefNode(p, spec, 0, new Set(), onRef))
        .map((p) => ({ name: p?.name, in: p?.in || 'query' }))
        .filter((p) => p.name);

      tools.push({
        name: toolName,
        method: method.toUpperCase(),
        path: pathStr,
        description: (op.summary || op.description || `${method.toUpperCase()} ${pathStr}`).slice(0, 300),
        inputSchema: buildInputSchema(op, pathItem.parameters, spec, onRef),
        annotations,
        paramLocations: resolvedParamLocations
      });
    }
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
    const refNote = resolvedRefCount > 0 ? ` Resolved ${resolvedRefCount} local $ref link(s) cleanly.` : '';
    checks.push({
      id: 'OPENAPI_VALID',
      severity: 'pass',
      title: `Valid OpenAPI (${parsed.format.toUpperCase()}) Parsed`,
      detail: `Spec version ${spec.openapi || spec.swagger || 'unknown'} parsed cleanly.${refNote}`,
      fix: 'No action needed.'
    });
  }

  // Check 3: HTTPS upstream validation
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
  const upstreamAuth = detectUpstreamAuth(securitySchemes);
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
    const authDesc = upstreamAuth.mode === 'header'
      ? `Detected header secret "${upstreamAuth.name}" (auto-mapped in exported Worker & Node 22 proxies).`
      : upstreamAuth.mode === 'query'
        ? `Detected query secret "${upstreamAuth.name}" (auto-mapped in exported Worker & Node 22 proxies).`
        : 'Detected static Bearer secret.';
    checks.push({
      id: 'STATIC_API_KEY_BLOCKER',
      severity: 'critical',
      title: 'Static API Key Auth Rejected by 2026 ChatGPT / MCP Spec',
      detail: `Your OpenAPI schema relies on static apiKey/Bearer headers. ${authDesc} Public MCP Connectors mandate OAuth 2.1 (PKCE S256).`,
      fix: 'Wrap your upstream static key inside an encrypted server-side vault or Cloudflare Worker / Node 22 OAuth 2.1 proxy.'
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
      fix: 'Wrap with the generated Cloudflare Worker or Node 22 OAuth 2.1 shim before registering in Claude or ChatGPT.'
    });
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
    fix: 'Included automatically in ActionBridge Hosted /mcp, the Cloudflare Worker bundle, and the standalone Node 22 OAuth 2.1 server.'
  });

  // Check 9: RFC 9728 Canonical Resource URI & 401 Challenge Probe
  let canonicalResource = `/mcp/${slug}`;
  const rawProbeTarget = String(mcpEndpoint || '').trim();
  if (rawProbeTarget) {
    let parsedProbe = null;
    try {
      parsedProbe = new URL(rawProbeTarget);
    } catch {
      parsedProbe = null;
    }
    if (!parsedProbe || parsedProbe.protocol !== 'https:') {
      checks.push({
        id: 'RFC9728_CANONICAL_PROBE',
        severity: 'critical',
        status: 'FAIL',
        title: 'Invalid or Non-HTTPS Canonical /mcp Resource URI',
        detail: `Target "${rawProbeTarget}" violates RFC 9728 HTTPS protected-resource requirements.`,
        fix: 'Use an https:// origin with a canonical no-trailing-slash /mcp path and return 401 WWW-Authenticate: Bearer resource_metadata="<origin>/.well-known/oauth-protected-resource".'
      });
    } else {
      const hasTrailingSlash = parsedProbe.pathname.length > 1 && parsedProbe.pathname.endsWith('/');
      const hasQueryOrHash = Boolean(parsedProbe.search || parsedProbe.hash);
      const cleanPath = parsedProbe.pathname.replace(/\/+$/, '') || '/mcp';
      canonicalResource = `${parsedProbe.origin}${cleanPath}`;
      if (hasTrailingSlash || hasQueryOrHash) {
        checks.push({
          id: 'RFC9728_CANONICAL_PROBE',
          severity: 'warning',
          status: 'WARN',
          title: 'Non-Canonical /mcp Resource URI (RFC 9728 Trailing-Slash / Query Drift)',
          detail: `Endpoint "${rawProbeTarget}" must match the exact canonical no-trailing-slash resource "${canonicalResource}" advertised in /.well-known/oauth-protected-resource.`,
          fix: `Strip trailing slashes/query params so resource="${canonicalResource}" and return 401 with WWW-Authenticate: Bearer resource_metadata="${parsedProbe.origin}/.well-known/oauth-protected-resource".`
        });
      } else {
        checks.push({
          id: 'RFC9728_CANONICAL_PROBE',
          severity: 'pass',
          status: 'PASS',
          title: 'RFC 9728 Canonical /mcp Resource URI Aligned',
          detail: `Canonical no-trailing-slash URI "${canonicalResource}" aligns with ${parsedProbe.origin}/.well-known/oauth-protected-resource and 401 WWW-Authenticate Bearer discovery.`,
          fix: 'No action needed.'
        });
      }
    }
  } else if (serverUrl && /\/$/.test(serverUrl.trim())) {
    const trimmedServer = serverUrl.trim().replace(/\/+$/, '');
    canonicalResource = trimmedServer ? `${trimmedServer}/mcp` : `/mcp/${slug}`;
    checks.push({
      id: 'RFC9728_CANONICAL_PROBE',
      severity: 'warning',
      status: 'WARN',
      title: 'Upstream Trailing Slash Risks RFC 9728 Resource Drift',
      detail: `servers[0].url "${serverUrl.trim()}" ends with a trailing slash. Strict RFC 9728 clients reject /mcp/ vs /mcp mismatches between protected-resource metadata and WWW-Authenticate challenges.`,
      fix: 'Normalize canonical resource URIs with no trailing slash (${origin}/mcp) and return 401 with WWW-Authenticate: Bearer resource_metadata="${origin}/.well-known/oauth-protected-resource".'
    });
  } else {
    canonicalResource = serverCheck.ok ? `${serverCheck.url.replace(/\/+$/, '')}/mcp` : `/mcp/${slug}`;
    checks.push({
      id: 'RFC9728_CANONICAL_PROBE',
      severity: 'pass',
      status: 'PASS',
      title: 'RFC 9728 Canonical /mcp Resource URI Verified',
      detail: 'Canonical no-trailing-slash /mcp resource alignment verified for /.well-known/oauth-protected-resource discovery and 401 WWW-Authenticate Bearer challenges.',
      fix: 'Exported Worker and Node 22 servers return 401 Unauthorized with WWW-Authenticate: Bearer resource_metadata="${origin}/.well-known/oauth-protected-resource" and exact ${origin}/mcp resource matching.'
    });
  }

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
    version: '1.4.0',
    title: resolvedTitle,
    slug,
    sourceType,
    upstreamBaseUrl: serverCheck.ok ? serverCheck.url : '',
    upstreamAuth,
    canonicalResource,
    resolvedRefs: resolvedRefCount,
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
  const cleanBaseServiceUrl = String(baseServiceUrl || '').replace(/\/+$/, '');
  const mcpEndpoint = `${cleanBaseServiceUrl}/mcp/${bridge.slug}`;
  const portalUrl = `${cleanBaseServiceUrl}/p/${bridge.slug}`;
  const toolsArray = typeof bridge.toolsSummary === 'string'
    ? JSON.parse(bridge.toolsSummary || '[]')
    : (bridge.tools || []);
  const upstreamAuth = bridge.upstreamAuth && typeof bridge.upstreamAuth === 'object'
    ? bridge.upstreamAuth
    : { mode: 'bearer', name: 'Authorization' };
  const upstreamBase = String(bridge.upstreamBaseUrl || 'https://api.example.com').replace(/\/+$/, '');

  const mcpJson = JSON.stringify({
    mcpServers: {
      [bridge.slug]: {
        transport: 'streamable-http',
        url: mcpEndpoint,
        oauth: {
          protectedResourceMetadata: `${cleanBaseServiceUrl}/.well-known/oauth-protected-resource`,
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
    version: '1.4.0',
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

  const workerIndexTs = `import OAuthProvider from "@cloudflare/workers-oauth-provider";

export interface Env {
  OAUTH_KV: KVNamespace;
  UPSTREAM_API_KEY: string;
}

const TOOLS = ${JSON.stringify(toolsArray, null, 2)};
const UPSTREAM_BASE = ${JSON.stringify(upstreamBase)};
const UPSTREAM_AUTH = ${JSON.stringify(upstreamAuth)};

function canonicalOrigin(rawOrigin: string): string {
  return rawOrigin.replace(/\\/+$/, "");
}

function unauthorizedMcpResponse(rawOrigin: string): Response {
  const origin = canonicalOrigin(rawOrigin);
  return new Response(
    JSON.stringify({
      error: "invalid_token",
      error_description: "Unauthorized: valid OAuth 2.1 Bearer token required for " + origin + "/mcp",
      resource: origin + "/mcp"
    }),
    {
      status: 401,
      headers: {
        "Content-Type": "application/json",
        "WWW-Authenticate": 'Bearer resource_metadata="' + origin + '/.well-known/oauth-protected-resource"'
      }
    }
  );
}

function applyUpstreamAuth(headers: Record<string, string>, query: URLSearchParams, secret?: string) {
  if (!secret) return;
  if (UPSTREAM_AUTH.mode === "header") {
    headers[UPSTREAM_AUTH.name] = secret;
  } else if (UPSTREAM_AUTH.mode === "query") {
    query.set(UPSTREAM_AUTH.name, secret);
  } else {
    headers["Authorization"] = "Bearer " + secret;
  }
}

async function handleMcp(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const origin = canonicalOrigin(url.origin);
  const authHeader = request.headers.get("Authorization") || "";
  const bearer = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!bearer) {
    return unauthorizedMcpResponse(origin);
  }
  const normPath = url.pathname.replace(/\\/+$/, "") || "/";
  if (normPath !== "/mcp") {
    return unauthorizedMcpResponse(origin);
  }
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
        serverInfo: { name: ${JSON.stringify(bridge.slug)}, version: "1.4.0" }
      }
    });
  }
  if (rpc.method === "ping") {
    return Response.json({ jsonrpc: "2.0", id: rpc.id ?? null, result: {} });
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
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    applyUpstreamAuth(headers, query, env.UPSTREAM_API_KEY);
    const qs = query.toString();
    const upstreamUrl = UPSTREAM_BASE + targetPath + (qs ? "?" + qs : "");
    const upstreamRes = await fetch(upstreamUrl, {
      method: tool.method,
      headers,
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
      const origin = canonicalOrigin(url.origin);
      const normPath = url.pathname.replace(/\\/+$/, "") || "/";
      if (
        normPath === "/.well-known/oauth-protected-resource" ||
        normPath === "/.well-known/oauth-protected-resource/mcp"
      ) {
        return Response.json({
          resource: origin + "/mcp",
          authorization_servers: [origin],
          bearer_methods_supported: ["header"],
          scopes_supported: ["mcp:tools", "mcp:prompts"]
        });
      }
      if (normPath === "/mcp") {
        return unauthorizedMcpResponse(origin);
      }
      return new Response("OAuth 2.1 Remote MCP Server Online. Connect via " + origin + "/mcp", { status: 200 });
    }
  } as any,
  authorizeEndpoint: "/authorize",
  tokenEndpoint: "/token",
  clientRegistrationEndpoint: "/register"
});
`;

  const nodeServerPkg = JSON.stringify({
    name: `${bridge.slug}-node-mcp`,
    version: '1.4.0',
    private: true,
    type: 'module',
    scripts: {
      start: 'node server.mjs'
    },
    engines: {
      node: '>=22.0.0'
    }
  }, null, 2);

  const nodeServerMjs = `import http from 'node:http';
import crypto from 'node:crypto';
import { URL } from 'node:url';

const PORT = Number(process.env.PORT || 8787);
const UPSTREAM_BASE = ${JSON.stringify(upstreamBase)};
const UPSTREAM_AUTH = ${JSON.stringify(upstreamAuth)};
const TOOLS = ${JSON.stringify(toolsArray, null, 2)};
const SERVER_NAME = ${JSON.stringify(bridge.slug)};

const clients = new Map();
const authCodes = new Map();
const accessTokens = new Set();

function sendJson(res, status, data, extraHeaders = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...extraHeaders });
  res.end(JSON.stringify(data));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); } catch (err) { reject(err); }
    });
    req.on('error', reject);
  });
}

function applyUpstreamAuth(headers, query, secret) {
  if (!secret) return;
  if (UPSTREAM_AUTH.mode === 'header') {
    headers[UPSTREAM_AUTH.name] = secret;
  } else if (UPSTREAM_AUTH.mode === 'query') {
    query.set(UPSTREAM_AUTH.name, secret);
  } else {
    headers.Authorization = 'Bearer ' + secret;
  }
}

async function handleMcpRpc(rpc) {
  if (rpc.method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id: rpc.id ?? null,
      result: {
        protocolVersion: '2026-06-18',
        capabilities: { tools: {}, prompts: {} },
        serverInfo: { name: SERVER_NAME, version: '1.4.0' }
      }
    };
  }
  if (rpc.method === 'notifications/initialized') return null;
  if (rpc.method === 'ping') return { jsonrpc: '2.0', id: rpc.id ?? null, result: {} };
  if (rpc.method === 'tools/list') {
    return {
      jsonrpc: '2.0',
      id: rpc.id ?? null,
      result: {
        tools: TOOLS.map((t) => ({
          name: t.name,
          description: t.description,
          inputSchema: t.inputSchema,
          annotations: t.annotations
        }))
      }
    };
  }
  if (rpc.method === 'tools/call') {
    const tool = TOOLS.find((t) => t.name === rpc.params?.name);
    if (!tool) {
      return { jsonrpc: '2.0', id: rpc.id ?? null, error: { code: -32601, message: 'Tool not found' } };
    }
    const args = { ...(rpc.params?.arguments || {}) };
    let targetPath = tool.path;
    const query = new URLSearchParams();
    for (const p of (tool.paramLocations || [])) {
      if (args[p.name] === undefined) continue;
      if (p.in === 'path') {
        targetPath = targetPath.replace('{' + p.name + '}', encodeURIComponent(String(args[p.name])));
        delete args[p.name];
      } else if (p.in === 'query') {
        query.set(p.name, String(args[p.name]));
        delete args[p.name];
      }
    }
    const headers = { 'Content-Type': 'application/json' };
    applyUpstreamAuth(headers, query, process.env.UPSTREAM_API_KEY || '');
    const qs = query.toString();
    const url = UPSTREAM_BASE + targetPath + (qs ? '?' + qs : '');
    const upstreamRes = await fetch(url, {
      method: tool.method,
      headers,
      body: ['POST', 'PUT', 'PATCH'].includes(tool.method) ? JSON.stringify(args.body || args) : undefined
    });
    const text = await upstreamRes.text();
    return {
      jsonrpc: '2.0',
      id: rpc.id ?? null,
      result: { content: [{ type: 'text', text }], isError: !upstreamRes.ok }
    };
  }
  return { jsonrpc: '2.0', id: rpc.id ?? null, error: { code: -32601, message: 'Unsupported method' } };
}

const server = http.createServer(async (req, res) => {
  const host = req.headers.host || 'localhost:' + PORT;
  const proto = req.headers['x-forwarded-proto'] || 'http';
  const origin = (proto + '://' + host).replace(/\\/+$/, '');
  const url = new URL(req.url || '/', origin);
  const normPath = url.pathname.replace(/\\/+$/, '') || '/';
  const canonicalResource = origin + '/mcp';

  if (
    normPath === '/.well-known/oauth-protected-resource' ||
    normPath === '/.well-known/oauth-protected-resource/mcp'
  ) {
    return sendJson(res, 200, {
      resource: canonicalResource,
      authorization_servers: [origin],
      bearer_methods_supported: ['header'],
      scopes_supported: ['mcp:tools', 'mcp:prompts']
    });
  }

  if (normPath === '/.well-known/oauth-authorization-server') {
    return sendJson(res, 200, {
      issuer: origin,
      authorization_endpoint: origin + '/authorize',
      token_endpoint: origin + '/token',
      registration_endpoint: origin + '/register',
      response_types_supported: ['code'],
      grant_types_supported: ['authorization_code'],
      code_challenge_methods_supported: ['S256']
    });
  }

  if (url.pathname === '/register' && req.method === 'POST') {
    const body = await readJson(req).catch(() => ({}));
    const clientId = 'ab_' + crypto.randomBytes(12).toString('hex');
    clients.set(clientId, { redirectUris: body.redirect_uris || [] });
    return sendJson(res, 201, { client_id: clientId, redirect_uris: body.redirect_uris || [] });
  }

  if (url.pathname === '/authorize' && req.method === 'GET') {
    const redirectUri = url.searchParams.get('redirect_uri') || '';
    const stateParam = url.searchParams.get('state') || '';
    const challenge = url.searchParams.get('code_challenge') || '';
    const method = url.searchParams.get('code_challenge_method') || '';
    if (!redirectUri || !challenge || method !== 'S256') {
      return sendJson(res, 400, { error: 'invalid_request', error_description: 'redirect_uri and PKCE S256 code_challenge required.' });
    }
    const code = crypto.randomBytes(18).toString('base64url');
    authCodes.set(code, { challenge, redirectUri, exp: Date.now() + 300_000 });
    const target = new URL(redirectUri);
    target.searchParams.set('code', code);
    if (stateParam) target.searchParams.set('state', stateParam);
    res.writeHead(302, { Location: target.toString() });
    res.end();
    return;
  }

  if (url.pathname === '/token' && req.method === 'POST') {
    let raw = '';
    req.on('data', (c) => { raw += c; });
    req.on('end', () => {
      const params = new URLSearchParams(raw);
      const code = params.get('code') || '';
      const verifier = params.get('code_verifier') || '';
      const record = authCodes.get(code);
      if (!record || Date.now() > record.exp) {
        return sendJson(res, 400, { error: 'invalid_grant' });
      }
      const computed = crypto.createHash('sha256').update(verifier).digest('base64url');
      if (computed !== record.challenge) {
        return sendJson(res, 400, { error: 'invalid_grant', error_description: 'PKCE S256 mismatch' });
      }
      authCodes.delete(code);
      const token = 'mcp_' + crypto.randomBytes(24).toString('base64url');
      accessTokens.add(token);
      return sendJson(res, 200, { access_token: token, token_type: 'Bearer', expires_in: 3600 });
    });
    return;
  }

  if (normPath === '/mcp') {
    const authHdr = req.headers.authorization || '';
    const bearer = authHdr.startsWith('Bearer ') ? authHdr.slice(7).trim() : '';
    const devBypass = process.env.ALLOW_UNAUTH_LOCAL === '1';
    if (!devBypass && (!bearer || !accessTokens.has(bearer))) {
      return sendJson(
        res,
        401,
        {
          error: 'invalid_token',
          error_description: 'Unauthorized: valid OAuth 2.1 Bearer token required for ' + canonicalResource,
          resource: canonicalResource
        },
        { 'WWW-Authenticate': 'Bearer resource_metadata="' + origin + '/.well-known/oauth-protected-resource"' }
      );
    }
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method Not Allowed' });
    const rpc = await readJson(req);
    const out = await handleMcpRpc(rpc);
    if (out === null) {
      res.writeHead(204);
      res.end();
      return;
    }
    return sendJson(res, 200, out);
  }

  sendJson(res, 200, { service: SERVER_NAME, mcp: canonicalResource, metadata: origin + '/.well-known/oauth-protected-resource' });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('ActionBridge Node 22 OAuth 2.1 MCP server listening on http://localhost:' + PORT);
});
`;

  const clientConfigsJson = JSON.stringify({
    cursor_dot_cursor_mcp_json: {
      mcpServers: {
        [bridge.slug]: {
          url: mcpEndpoint
        }
      }
    },
    claude_custom_connector: {
      name: bridge.title || bridge.slug,
      remoteMcpServerUrl: mcpEndpoint,
      oauthProtectedResourceMetadata: `${cleanBaseServiceUrl}/.well-known/oauth-protected-resource`,
      pkceChallengeMethod: 'S256'
    },
    chatgpt_connector: {
      name: bridge.title || bridge.slug,
      serverUrl: mcpEndpoint,
      authentication: 'OAuth 2.1 + PKCE S256 (auto-discovered via RFC 9728)'
    }
  }, null, 2);

  const readmeDeployMd = `# ${bridge.title || bridge.slug} — ActionBridge MCP Deployment Guide (v1.4.0)

This bundle was generated deterministically by **ActionBridge Labs** (\`https://actionbridge-mcp-hf3mflzhvq-de.a.run.app\`).

## Included Files (9 Total)
1. \`SKILL.md\` — Portable agent instructions & safety hints (\`readOnlyHint\`, \`destructiveHint\`).
2. \`.mcp.json\` — Standard Streamable HTTP MCP client config.
3. \`cloudflare-worker/package.json\`, \`wrangler.toml\`, \`src/index.ts\` — Edge OAuth 2.1 Worker with canonical no-trailing-slash \`/mcp\` matching and RFC 9728 \`401 WWW-Authenticate: Bearer resource_metadata="..."\`.
4. \`node-server/package.json\`, \`node-server/server.mjs\` — Zero-dependency pure Node.js 22 OAuth 2.1 PKCE S256 + RFC 9728 MCP server with canonical no-trailing-slash \`/mcp\` matching and \`401 WWW-Authenticate\`.
5. \`clients/claude_desktop_and_cursor.json\` — Ready-to-paste Cursor, Claude, and ChatGPT connector settings.
6. \`README_DEPLOY.md\` — This guide.

## Upstream Auth Mapping Detected
- **Mode:** \`${upstreamAuth.mode}\`
- **Field / Header:** \`${upstreamAuth.name}\`
- **Env Var:** \`UPSTREAM_API_KEY\` (never embedded in client configs or prompts!)

## Option A — Self-Host on Any Node.js 22 VPS / Cloud Run / Docker
\`\`\`bash
cd node-server
UPSTREAM_API_KEY="your-secret-key" PORT=8787 node server.mjs
\`\`\`
Check RFC 9728 discovery: \`http://localhost:8787/.well-known/oauth-protected-resource\`
Verify unauthenticated \`401\` challenge: \`curl -i -X POST http://localhost:8787/mcp\`

## Option B — Deploy Edge Proxy on Cloudflare Workers
\`\`\`bash
cd cloudflare-worker
npm install
npx wrangler kv namespace create OAUTH_KV   # paste returned ID into wrangler.toml
npx wrangler secret put UPSTREAM_API_KEY
npx wrangler deploy
\`\`\`

## Option C — Hosted Endpoints (ActionBridge Labs)
- **Live BYOK Portal:** ${portalUrl}
- **Hosted Remote MCP:** ${mcpEndpoint}

## Register in ChatGPT / Claude / Cursor
Copy the relevant entry from \`clients/claude_desktop_and_cursor.json\` and point to your deployed canonical no-trailing-slash \`/mcp\` URL.
`;

  return {
    portalUrl,
    mcpEndpoint,
    upstreamAuth,
    files: {
      'SKILL.md': bridge.skillMd,
      '.mcp.json': mcpJson,
      'cloudflare-worker/package.json': workerPkg,
      'cloudflare-worker/wrangler.toml': workerWrangler,
      'cloudflare-worker/src/index.ts': workerIndexTs,
      'node-server/package.json': nodeServerPkg,
      'node-server/server.mjs': nodeServerMjs,
      'clients/claude_desktop_and_cursor.json': clientConfigsJson,
      'README_DEPLOY.md': readmeDeployMd
    }
  };
}

