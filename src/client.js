import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import {
  getFirestore,
  collection,
  query,
  where,
  doc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';

const PRESET_GPT = {
  title: 'SaaS CRM Deal Desk GPT',
  sourceType: 'custom_gpt',
  legacyLink: 'https://chatgpt.com/g/g-9k2-deal-desk',
  systemPrompt:
    'You are a B2B Revenue Operations assistant. Always check live deal pipeline status before drafting follow-up emails. Never trigger archiveDeal without explicit user approval.',
  openapiRaw: JSON.stringify(
    {
      openapi: '3.1.0',
      info: { title: 'SaaS CRM Deal Desk GPT', version: '1.0.0' },
      servers: [{ url: 'https://httpbin.org' }],
      components: {
        securitySchemes: {
          ApiKeyAuth: { type: 'apiKey', in: 'header', name: 'X-API-Key' }
        }
      },
      paths: {
        '/get': {
          get: {
            operationId: 'getPipelineSnapshot',
            summary: 'Inspect current pipeline health metrics and open opportunities',
            parameters: [{ name: 'account', in: 'query', required: false, schema: { type: 'string' } }]
          }
        },
        '/anything/{dealId}': {
          delete: {
            summary: 'Archive or delete a closed deal record',
            parameters: [{ name: 'dealId', in: 'path', required: true, schema: { type: 'string' } }]
          }
        }
      }
    },
    null,
    2
  )
};

const PRESET_GEM = {
  title: 'Technical SOP & Release Reviewer Gem',
  sourceType: 'gemini_gem',
  legacyLink: 'https://gemini.google.com/gem/sop-reviewer',
  systemPrompt:
    'Review engineering release checklists against production readiness rules. Output concise severity-ranked risks, rollback criteria, and customer changelog notes.',
  openapiRaw: ''
};

const PRESET_REF = {
  title: 'Commerce Orders & Refunds Assistant',
  sourceType: 'custom_gpt',
  legacyLink: 'https://chatgpt.com/g/g-commerce-ops',
  systemPrompt:
    'You are an e-commerce support operations agent. Always fetch order status via getOrderDetails before issuing refunds. Require explicit human approval before calling issueOrderRefund.',
  openapiRaw: JSON.stringify(
    {
      openapi: '3.1.0',
      info: { title: 'Commerce Orders & Refunds Assistant', version: '2.0.0' },
      servers: [{ url: 'https://api.example-shop.com/v2' }],
      components: {
        securitySchemes: {
          ShopifyToken: { type: 'apiKey', in: 'header', name: 'X-Shopify-Access-Token' }
        },
        parameters: {
          OrderIdParam: {
            name: 'orderId',
            in: 'path',
            required: true,
            description: 'Unique commerce order ID',
            schema: { type: 'string' }
          }
        },
        schemas: {
          OrderItem: {
            type: 'object',
            required: ['sku', 'qty'],
            properties: {
              sku: { type: 'string', description: 'Line-item SKU identifier' },
              qty: { type: 'integer', description: 'Quantity affected' }
            }
          },
          BaseAudit: {
            type: 'object',
            required: ['reason'],
            properties: {
              reason: { type: 'string', enum: ['damaged', 'late', 'duplicate'], description: 'Refund justification code' }
            }
          },
          RefundPayload: {
            allOf: [
              { $ref: '#/components/schemas/BaseAudit' },
              {
                type: 'object',
                required: ['amountUsd'],
                properties: {
                  amountUsd: { type: 'number', description: 'Refund amount in USD' },
                  items: { type: 'array', items: { $ref: '#/components/schemas/OrderItem' }, description: 'Affected order items' }
                }
              }
            ]
          }
        },
        requestBodies: {
          RefundBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/RefundPayload' }
              }
            }
          }
        }
      },
      paths: {
        '/orders/{orderId}': {
          get: {
            operationId: 'getOrderDetails',
            summary: 'Look up order fulfillment status and line items',
            parameters: [{ $ref: '#/components/parameters/OrderIdParam' }]
          }
        },
        '/orders/{orderId}/refund': {
          post: {
            operationId: 'issueOrderRefund',
            summary: 'Issue a partial or full refund for an order',
            parameters: [{ $ref: '#/components/parameters/OrderIdParam' }],
            requestBody: { $ref: '#/components/requestBodies/RefundBody' }
          }
        }
      }
    },
    null,
    2
  )
};

const PRESET_STRIPE = {
  title: 'Stripe Billing GPT (Static Key)',
  sourceType: 'custom_gpt',
  legacyLink: 'https://chatgpt.com/g/g-stripe-billing-ops',
  systemPrompt:
    'You are a SaaS billing operations assistant. Always call getCustomerInvoices before issuing credits or drafts. Require explicit human approval before calling cancelSubscription.',
  openapiRaw: JSON.stringify(
    {
      openapi: '3.1.0',
      info: { title: 'Stripe Billing GPT (Static Key)', version: '1.5.0' },
      servers: [{ url: 'https://api.stripe.com/v1/' }],
      components: {
        securitySchemes: {
          StripeStaticKey: { type: 'apiKey', in: 'header', name: 'X-API-Key' }
        }
      },
      paths: {
        '/customers/{customerId}/invoices': {
          get: {
            operationId: 'getCustomerInvoices',
            summary: 'List recent invoices and payment status for a customer',
            parameters: [
              { name: 'customerId', in: 'path', required: true, schema: { type: 'string' }, description: 'Stripe customer ID (cus_...)' },
              { name: 'limit', in: 'query', required: false, schema: { type: 'integer' }, description: 'Maximum invoices to return' }
            ]
          }
        },
        '/invoices': {
          post: {
            operationId: 'createDraftInvoice',
            summary: 'Create a draft invoice for manual review before finalizing',
            requestBody: {
              required: true,
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['customer', 'amount_cents', 'currency'],
                    properties: {
                      customer: { type: 'string', description: 'Customer ID (cus_...)' },
                      amount_cents: { type: 'integer', description: 'Invoice amount in minor units' },
                      currency: { type: 'string', enum: ['usd', 'eur', 'gbp'], description: 'ISO currency code' }
                    }
                  }
                }
              }
            }
          }
        },
        '/subscriptions/{subscriptionId}': {
          delete: {
            operationId: 'cancelSubscription',
            summary: 'Cancel an active recurring billing subscription immediately',
            parameters: [
              { name: 'subscriptionId', in: 'path', required: true, schema: { type: 'string' }, description: 'Stripe subscription ID (sub_...)' }
            ]
          }
        }
      }
    },
    null,
    2
  )
};

// Pure-JS PKZIP (STORE method 0, IEEE 802.3 CRC-32) for zero-dependency .zip downloads
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let j = 0; j < 8; j += 1) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    c = CRC32_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function buildZipBlob(filesMap) {
  const enc = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;
  const entries = Object.entries(filesMap || {});

  for (const [name, content] of entries) {
    const nameBytes = enc.encode(name);
    const dataBytes = enc.encode(typeof content === 'string' ? content : String(content ?? ''));
    const crc = crc32(dataBytes);

    const local = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8
    lv.setUint16(8, 0, true); // STORE
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x5d92, true); // DOS date ~2026-12-18
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    local.set(nameBytes, 30);

    localParts.push(local, dataBytes);

    const central = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5d92, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    central.set(nameBytes, 46);
    centralParts.push(central);

    offset += local.length + dataBytes.length;
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...localParts, ...centralParts, eocd], { type: 'application/zip' });
}

function synthesizeSampleArgs(inputSchema) {
  const args = {};
  const props = inputSchema?.properties || {};
  for (const [k, def] of Object.entries(props)) {
    if (Array.isArray(def?.enum) && def.enum.length) args[k] = def.enum[0];
    else if (def?.type === 'integer') args[k] = 1;
    else if (def?.type === 'number') args[k] = 49.5;
    else if (def?.type === 'boolean') args[k] = true;
    else if (def?.type === 'array') args[k] = [];
    else if (def?.type === 'object') args[k] = {};
    else args[k] = k.toLowerCase().includes('id') ? 'demo-1042' : `sample_${k}`;
  }
  return args;
}

let activeRpcTab = 'init';

function buildMcpRpcPayload(diag, tab = 'init') {
  if (!diag) return '';
  const serverName = diag.slug || 'migrated-mcp';
  const auth = diag.upstreamAuth || { mode: 'bearer', name: 'Authorization' };
  const authHeaderPreview = auth.mode === 'header'
    ? `{ "${auth.name}": "<env.UPSTREAM_API_KEY>" }`
    : auth.mode === 'query'
      ? `query ?${auth.name}=<env.UPSTREAM_API_KEY>`
      : '{ "Authorization": "Bearer <env.UPSTREAM_API_KEY>" }';

  if (tab === 'list') {
    return JSON.stringify({
      request: { method: 'POST', url: `/mcp/${serverName}`, body: { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} } },
      response: {
        jsonrpc: '2.0',
        id: 2,
        result: {
          tools: (diag.tools || []).map((t) => ({
            name: t.name,
            description: t.description,
            inputSchema: t.inputSchema,
            annotations: t.annotations
          }))
        }
      }
    }, null, 2);
  }
  if (tab === 'call') {
    const first = (diag.tools || [])[0];
    if (!first) {
      return JSON.stringify({
        note: 'Prompt-only assistant (no OpenAPI tools extracted). Add an OpenAPI schema to simulate tools/call.',
        upstreamAuthMapping: authHeaderPreview
      }, null, 2);
    }
    const sampleArgs = synthesizeSampleArgs(first.inputSchema);
    return JSON.stringify({
      request: {
        method: 'POST',
        url: `/mcp/${serverName}`,
        body: { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: first.name, arguments: sampleArgs } }
      },
      dryRunUpstreamProxy: {
        method: first.method,
        url: `${diag.upstreamBaseUrl || 'https://api.example.com'}${first.path}`,
        injectedAuth: authHeaderPreview,
        safetyGate: first.annotations?.destructiveHint ? 'REQUIRES_HUMAN_CONFIRMATION' : 'SAFE_TO_EXECUTE'
      }
    }, null, 2);
  }
  return JSON.stringify({
    request: {
      method: 'POST',
      url: `/mcp/${serverName}`,
      body: {
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: { protocolVersion: '2026-06-18', capabilities: {}, clientInfo: { name: 'inspector', version: '1.3.0' } }
      }
    },
    response: {
      jsonrpc: '2.0',
      id: 1,
      result: {
        protocolVersion: '2026-06-18',
        capabilities: { tools: {}, prompts: {} },
        serverInfo: { name: serverName, version: '1.3.0' }
      }
    }
  }, null, 2);
}

// Redirect 127.0.0.1 to localhost before Firebase Auth popup checks
const standaloneUrl = new URL(window.location.href);
if (standaloneUrl.hostname === '127.0.0.1') {
  standaloneUrl.hostname = 'localhost';
  window.location.replace(standaloneUrl.toString());
}

const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write'
};

let app;
let auth;
let db;
let catalogConfig = {
  passUrl: 'https://yibai4.gumroad.com/l/axmezq',
  proUrl: 'https://yibai4.gumroad.com/l/yjrbd'
};

let currentUser = null;
let currentEntitlement = null;
let latestDiag = null;
let latestBundle = null;
let unsubBridges = null;
let unsubEntitlement = null;

function handleFirestoreError(error, operationType, path) {
  const u = auth?.currentUser;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u?.uid || null,
      email: u?.email || null,
      emailVerified: u?.emailVerified ?? null
    }
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  showGlobalAlert(`Data access error: ${errInfo.error}`, 'error');
}

function showGlobalAlert(msg, type = 'info') {
  const el = document.getElementById('global-alert') || document.getElementById('claim-alert');
  if (!el) return;
  el.textContent = msg;
  el.className = `alert alert-${type}`;
  el.classList.remove('hidden');
}

function clearGlobalAlert() {
  const el = document.getElementById('global-alert') || document.getElementById('claim-alert');
  if (el) el.classList.add('hidden');
}

async function signInWithGoogle() {
  const openInBrowser = document.getElementById('open-browser-signin');
  try {
    const provider = new GoogleAuthProvider();
    const res = await signInWithPopup(auth, provider);
    return res.user;
  } catch (err) {
    const code = err?.code || '';
    if (
      window.self !== window.top ||
      code === 'auth/popup-blocked' ||
      code === 'auth/popup-closed-by-user' ||
      code === 'auth/cancelled-popup-request' ||
      code === 'auth/unauthorized-domain'
    ) {
      if (openInBrowser) {
        openInBrowser.href = standaloneUrl.toString();
        openInBrowser.classList.remove('hidden');
      }
    }
    showGlobalAlert(`Google sign-in paused (${code || err.message}). If embedded, click "Open in Browser to Sign In".`, 'error');
    throw err;
  }
}

function updateAuthUI() {
  const authBtn = document.getElementById('auth-btn');
  const userLbl = document.getElementById('user-label');
  const tierBadge = document.getElementById('tier-badge');

  if (authBtn && userLbl) {
    if (currentUser) {
      authBtn.textContent = 'Sign Out';
      userLbl.textContent = currentUser.email || currentUser.displayName || 'Signed in';
      userLbl.classList.remove('hidden');
    } else {
      authBtn.textContent = 'Sign in with Google';
      userLbl.classList.add('hidden');
    }
  }

  if (tierBadge) {
    if (currentEntitlement?.active) {
      tierBadge.textContent = currentEntitlement.tier === 'pro' ? 'Hosted Pro Active' : 'Migration Pass Active';
      tierBadge.classList.add('active');
      document.getElementById('unlock-gate')?.classList.add('hidden');
    } else {
      tierBadge.textContent = document.getElementById('claim-view') ? (currentUser ? 'Signed In' : 'Guest') : 'Free Preview';
      tierBadge.classList.remove('active');
      document.getElementById('unlock-gate')?.classList.remove('hidden');
    }
  }

  const hasSavedOrDiag = Boolean(latestDiag);
  const saveBtn = document.getElementById('btn-save-bridge');
  if (saveBtn) saveBtn.disabled = !hasSavedOrDiag;
}

function renderDiagnostic(data) {
  latestDiag = data;
  document.getElementById('diag-empty').classList.add('hidden');
  document.getElementById('diag-results').classList.remove('hidden');
  document.getElementById('diag-score').textContent = `${data.score} / 100`;
  const refMeta = data.resolvedRefs > 0 ? ` · ${data.resolvedRefs} $ref resolved` : '';
  const checkCount = Array.isArray(data.checks) ? data.checks.length : 0;
  document.getElementById('diag-summary-meta').textContent = `${checkCount} checks · ${data.toolCount} MCP tool(s) extracted${refMeta} · slug: ${data.slug}`;

  const toolsStrip = document.getElementById('tools-strip');
  toolsStrip.innerHTML = '';
  for (const t of data.tools) {
    const chip = document.createElement('span');
    chip.className = 'tool-chip';
    const safety = t.annotations?.destructiveHint ? 'destructive' : (t.annotations?.readOnlyHint ? 'readOnly' : 'write');
    chip.textContent = `${t.name} [${t.method} · ${safety}]`;
    toolsStrip.appendChild(chip);
  }

  const list = document.getElementById('check-list');
  list.innerHTML = '';
  for (const c of data.checks) {
    const card = document.createElement('div');
    card.className = 'check-item';
    if (c.id) card.dataset.checkId = c.id;
    const top = document.createElement('div');
    top.className = 'check-top';

    const badge = document.createElement('span');
    badge.className = `badge badge-${c.severity}`;
    badge.textContent = c.severity;

    const title = document.createElement('span');
    title.className = 'check-title';
    title.textContent = c.title;

    top.append(badge, title);

    const detail = document.createElement('p');
    detail.className = 'check-detail';
    detail.textContent = c.detail;

    const fix = document.createElement('p');
    fix.className = 'check-fix';
    fix.textContent = `Action: ${c.fix}`;

    card.append(top, detail, fix);
    list.appendChild(card);
  }

  const rpcEl = document.getElementById('mcp-rpc-preview');
  if (rpcEl) {
    rpcEl.textContent = buildMcpRpcPayload(data, activeRpcTab);
  }

  document.getElementById('skill-preview').textContent = data.skillPreviewLines + '\n\n# ... Unlock full 9-file bundle (SKILL.md, .mcp.json, Worker & Node 22 OAuth 2.1 server) with Pass or Pro ...';
  document.getElementById('btn-save-bridge').disabled = false;
}

async function runDiagnostic() {
  clearGlobalAlert();
  const payload = {
    title: document.getElementById('input-title').value.trim(),
    sourceType: document.getElementById('input-source').value,
    legacyLink: document.getElementById('input-legacy-link').value.trim(),
    systemPrompt: document.getElementById('input-prompt').value,
    openapiRaw: document.getElementById('input-openapi').value
  };
  const btn = document.getElementById('btn-diagnose');
  btn.disabled = true;
  btn.textContent = 'Auditing...';
  try {
    const resp = await fetch('/api/diagnose', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || 'Diagnostic failed');
    renderDiagnostic(data);
  } catch (err) {
    showGlobalAlert(err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Run 30s MCP Diagnostic';
  }
}

async function saveCurrentBridge() {
  if (!latestDiag) return;
  clearGlobalAlert();

  if (!auth.currentUser) {
    await signInWithGoogle();
  }
  const user = auth.currentUser;
  if (!user) return;

  const btn = document.getElementById('btn-save-bridge');
  btn.disabled = true;
  btn.textContent = 'Saving...';

  try {
    const token = await user.getIdToken();
    const payload = {
      title: document.getElementById('input-title').value.trim(),
      sourceType: document.getElementById('input-source').value,
      legacyLink: document.getElementById('input-legacy-link').value.trim(),
      systemPrompt: document.getElementById('input-prompt').value,
      openapiRaw: document.getElementById('input-openapi').value,
      isPublicPortal: document.getElementById('toggle-portal').checked,
      isHostedMcp: document.getElementById('toggle-mcp').checked
    };

    const resp = await fetch('/api/bridges', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });
    const data = await resp.json();
    if (!resp.ok) {
      if (resp.status === 402) {
        showGlobalAlert(data.error || 'License upgrade or available bridge slot required to publish.', 'error');
        document.getElementById('license-section')?.scrollIntoView({ behavior: 'smooth' });
        return;
      }
      throw new Error(data.error || 'Failed to save bridge');
    }

    const exportBtn = document.getElementById('btn-export-bundle');
    exportBtn.disabled = false;
    exportBtn.dataset.bridgeId = data.bridgeId;
    showGlobalAlert(data.notice || 'Bridge saved!', 'success');
  } catch (err) {
    showGlobalAlert(err.message || 'Failed to save bridge.', 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Save Bridge & Create Portal';
  }
}

async function openExportModal(bridgeId) {
  if (!auth.currentUser) {
    await signInWithGoogle();
  }
  if (!auth.currentUser) return;
  const token = await auth.currentUser.getIdToken();
  const resp = await fetch('/api/export-bundle', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ bridgeId })
  });
  const data = await resp.json();
  if (!resp.ok) {
    showGlobalAlert(data.error || 'License required to export full bundle.', 'error');
    document.getElementById('license-section')?.scrollIntoView({ behavior: 'smooth' });
    return;
  }
  latestBundle = data;
  document.getElementById('bundle-urls').textContent = `BYOK Portal: ${data.portalUrl}\nHosted MCP: ${data.mcpEndpoint}`;
  document.getElementById('bundle-skill').textContent = data.files['SKILL.md'] || '';
  document.getElementById('bundle-mcpjson').textContent = data.files['.mcp.json'] || '';
  document.getElementById('bundle-worker').textContent = data.files['cloudflare-worker/src/index.ts'] || '';
  const nodeEl = document.getElementById('bundle-node-server');
  if (nodeEl) nodeEl.textContent = data.files['node-server/server.mjs'] || '';
  document.getElementById('bundle-modal').classList.remove('hidden');
}

async function toggleBridgePublish(id, data, btn) {
  clearGlobalAlert();
  if (!auth.currentUser) {
    await signInWithGoogle();
  }
  const user = auth.currentUser;
  if (!user) return;

  if (btn) btn.disabled = true;
  try {
    const token = await user.getIdToken();
    const currentlyLive = Boolean(data.isPublicPortal || data.isHostedMcp);
    const nextPortal = !currentlyLive;
    const nextMcp = !currentlyLive && Boolean(currentEntitlement?.active && currentEntitlement?.tier === 'pro');

    const resp = await fetch(`/api/bridges/${encodeURIComponent(id)}/publish`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        isPublicPortal: nextPortal,
        isHostedMcp: nextMcp
      })
    });
    const resData = await resp.json();
    if (!resp.ok) {
      showGlobalAlert(resData.error || 'License required to publish this bridge.', 'error');
      if (resp.status === 402) {
        document.getElementById('license-section')?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    const updated = resData.bridge || {};
    const liveNow = Boolean(updated.isPublicPortal || updated.isHostedMcp);
    showGlobalAlert(
      liveNow
        ? `Published "${updated.title || data.title}" (${[updated.isPublicPortal ? 'Portal' : '', updated.isHostedMcp ? 'MCP' : ''].filter(Boolean).join(' + ')}).`
        : `Unpublished "${updated.title || data.title}" to draft.`,
      'success'
    );
  } catch (err) {
    showGlobalAlert(err.message || 'Failed to update publish status.', 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

function renderSavedBridges(items) {
  const container = document.getElementById('bridges-container');
  container.innerHTML = '';
  if (!items.length) {
    container.innerHTML = '<div class="panel"><p class="section-sub">No saved bridges yet. Run a diagnostic above and save your first assistant.</p></div>';
    return;
  }
  for (const { id, data } of items) {
    const card = document.createElement('div');
    card.className = 'bridge-card';

    const meta = document.createElement('div');
    meta.className = 'bridge-meta';
    meta.style.flexWrap = 'wrap';
    meta.style.gap = '6px';

    const metaInfo = document.createElement('span');
    metaInfo.textContent = `${data.sourceType} · Score: ${data.score}/100`;

    const isLive = Boolean(data.isPublicPortal || data.isHostedMcp);
    const statusBadge = document.createElement('span');
    statusBadge.className = `badge ${isLive ? 'badge-pass' : 'badge-warning'}`;
    if (data.isPublicPortal && data.isHostedMcp) {
      statusBadge.textContent = 'LIVE PORTAL + MCP';
    } else if (data.isPublicPortal) {
      statusBadge.textContent = 'LIVE PORTAL';
    } else if (data.isHostedMcp) {
      statusBadge.textContent = 'LIVE MCP';
    } else {
      statusBadge.textContent = 'DRAFT — Activate License to Publish';
    }
    meta.append(metaInfo, statusBadge);

    const h3 = document.createElement('h3');
    h3.style.margin = '0';
    h3.style.fontSize = '16px';
    h3.textContent = data.title;

    const portalPath = `${window.location.origin}/p/${data.slug}`;
    const mcpPath = `${window.location.origin}/mcp/${data.slug}`;
    const endpoints = document.createElement('div');
    endpoints.className = 'endpoint-box';
    endpoints.textContent = `Portal: ${portalPath}\nMCP:    ${mcpPath}`;

    const actions = document.createElement('div');
    actions.className = 'action-row';

    const openPortalBtn = document.createElement('a');
    openPortalBtn.className = 'btn btn-secondary btn-sm';
    openPortalBtn.href = `/p/${data.slug}`;
    openPortalBtn.textContent = 'Open BYOK Portal';

    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'btn btn-secondary btn-sm';
    toggleBtn.type = 'button';
    toggleBtn.textContent = 'Toggle Publish';
    toggleBtn.addEventListener('click', () => toggleBridgePublish(id, data, toggleBtn));

    const dlBtn = document.createElement('button');
    dlBtn.className = 'btn btn-primary btn-sm';
    dlBtn.type = 'button';
    dlBtn.textContent = 'Export OAuth Bundle';
    dlBtn.addEventListener('click', () => openExportModal(id));

    const delBtn = document.createElement('button');
    delBtn.className = 'btn btn-ghost btn-sm';
    delBtn.type = 'button';
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', async () => {
      try {
        await deleteDoc(doc(db, 'bridges', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `bridges/${id}`);
      }
    });

    actions.append(openPortalBtn, toggleBtn, dlBtn, delBtn);
    card.append(meta, h3, endpoints, actions);
    container.appendChild(card);
  }
}

async function activateLicense(e) {
  e.preventDefault();
  clearGlobalAlert();
  if (!auth.currentUser) {
    await signInWithGoogle();
  }
  if (!auth.currentUser) return;
  const key = document.getElementById('license-key-input').value.trim();
  if (!key) return;
  const btn = document.getElementById('btn-activate-license');
  btn.disabled = true;
  btn.textContent = 'Verifying...';
  try {
    const token = await auth.currentUser.getIdToken();
    const resp = await fetch('/api/license/verify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ licenseKey: key })
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || 'License verification failed');
    currentEntitlement = data.entitlement;
    updateAuthUI();
    const autoCount = Array.isArray(data.autoPublished) ? data.autoPublished.length : 0;
    const autoNote = autoCount > 0 ? ` ${autoCount} draft bridge(s) auto-published!` : '';
    showGlobalAlert(`License activated (${data.entitlement.tier.toUpperCase()}). All full exports and portals are unlocked!${autoNote}`, 'success');
  } catch (err) {
    showGlobalAlert(err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Verify & Activate';
  }
}

// Standalone BYOK Portal Logic (/p/:slug)
async function initPortalMode(slug) {
  document.getElementById('main-app').classList.add('hidden');
  document.getElementById('main-nav').classList.add('hidden');
  document.getElementById('portal-view').classList.remove('hidden');

  const alertEl = document.getElementById('portal-alert');
  let portalData = null;
  const history = [];

  try {
    const resp = await fetch(`/api/portal/${encodeURIComponent(slug)}`);
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || 'Portal unavailable');
    portalData = data;
    document.getElementById('portal-title').textContent = data.title;
    const strip = document.getElementById('portal-tools');
    strip.innerHTML = '';
    for (const t of data.tools || []) {
      const chip = document.createElement('span');
      chip.className = 'tool-chip';
      chip.textContent = `${t.name} (${t.method} ${t.path})`;
      strip.appendChild(chip);
    }
    appendPortalMessage('assistant', `Portal ready. Available tools: ${(data.tools || []).map((t) => t.name).join(', ') || 'Prompt-only assistant'}. Enter your OpenAI or Gemini API key above to start.`);
  } catch (err) {
    alertEl.textContent = err.message;
    alertEl.className = 'alert alert-error';
    alertEl.classList.remove('hidden');
    return;
  }

  function appendPortalMessage(role, text) {
    const log = document.getElementById('portal-chat-log');
    const div = document.createElement('div');
    div.className = `chat-msg ${role}`;
    div.textContent = text;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  }

  async function callOpenAIByok(apiKey, userMsg) {
    const openAiTools = (portalData.tools || []).map((t) => ({
      type: 'function',
      function: { name: t.name, description: t.description, parameters: t.inputSchema }
    }));
    const messages = [
      { role: 'system', content: portalData.systemPrompt || 'You are a helpful assistant.' },
      ...history,
      { role: 'user', content: userMsg }
    ];
    const resp = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages,
        ...(openAiTools.length ? { tools: openAiTools } : {})
      })
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error?.message || 'OpenAI request failed');
    const msg = data.choices?.[0]?.message;
    if (msg?.tool_calls?.length) {
      messages.push(msg);
      for (const tc of msg.tool_calls) {
        const parsedArgs = JSON.parse(tc.function.arguments || '{}');
        appendPortalMessage('tool', `Calling tool ${tc.function.name}(${JSON.stringify(parsedArgs)})...`);
        const toolResp = await fetch(`/api/portal/${encodeURIComponent(slug)}/tool`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            toolName: tc.function.name,
            args: parsedArgs,
            upstreamBearer: document.getElementById('byok-upstream-token').value.trim()
          })
        });
        const toolResJson = await toolResp.json();
        appendPortalMessage('tool', `Tool output (${toolResJson.status || 'err'}): ${(toolResJson.output || toolResJson.error || '').slice(0, 400)}`);
        messages.push({ role: 'tool', tool_call_id: tc.id, content: JSON.stringify(toolResJson) });
      }
      const followResp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({ model: 'gpt-4o-mini', messages })
      });
      const followData = await followResp.json();
      return followData.choices?.[0]?.message?.content || 'Done.';
    }
    return msg?.content || '';
  }

  async function callGeminiByok(apiKey, userMsg) {
    const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: portalData.systemPrompt || 'You are a helpful assistant.' }] },
        contents: [
          ...history.map((h) => ({ role: h.role === 'assistant' ? 'model' : 'user', parts: [{ text: h.content }] })),
          { role: 'user', parts: [{ text: userMsg }] }
        ]
      })
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error?.message || 'Gemini request failed');
    return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }

  document.getElementById('portal-chat-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const apiKey = document.getElementById('byok-api-key').value.trim();
    const provider = document.getElementById('byok-provider').value;
    const input = document.getElementById('portal-chat-input');
    const text = input.value.trim();
    if (!apiKey) {
      alertEl.textContent = 'Please paste your OpenAI or Gemini API key in the BYOK field above.';
      alertEl.className = 'alert alert-error';
      alertEl.classList.remove('hidden');
      return;
    }
    if (!text) return;
    alertEl.classList.add('hidden');
    input.value = '';
    appendPortalMessage('user', text);

    const btn = document.getElementById('portal-send-btn');
    btn.disabled = true;
    try {
      const reply = provider === 'gemini' ? await callGeminiByok(apiKey, text) : await callOpenAIByok(apiKey, text);
      history.push({ role: 'user', content: text }, { role: 'assistant', content: reply });
      appendPortalMessage('assistant', reply);
    } catch (err) {
      appendPortalMessage('tool', `Error: ${err.message}`);
    } finally {
      btn.disabled = false;
    }
  });
}

function setupLegalModal() {
  const docs = {
    terms: {
      title: 'Terms of Service — ActionBridge Labs',
      html: '<p>ActionBridge Labs provides developer migration utilities (OpenAPI diagnostic, SKILL.md exporter, OAuth 2.1 starter templates, and BYOK portal hosting). You are responsible for maintaining valid upstream API credentials and complying with third-party model terms. ActionBridge Labs is not affiliated with OpenAI, Google, or Anthropic.</p>'
    },
    privacy: {
      title: 'Privacy Policy — Zero-Key-Storage Architecture',
      html: '<p>BYOK end-user API keys entered in <code>/p/:slug</code> client portals remain strictly in browser memory and are sent directly from your browser to OpenAI or Google Gemini. Saved bridge schemas are stored solely in your private authenticated workspace. Contact <a href="mailto:yibai2175@gmail.com">yibai2175@gmail.com</a> for deletion requests.</p>'
    },
    refund: {
      title: 'Refund Policy',
      html: '<p>Because digital code bundles and license keys unlock immediately upon purchase, one-time Migration Pass purchases are final once activated, unless the product fails to perform its documented diagnostic/export function. Monthly Hosted Pro subscriptions can be canceled at any time before renewal via Gumroad or by emailing <a href="mailto:yibai2175@gmail.com">yibai2175@gmail.com</a>.</p>'
    }
  };
  document.querySelectorAll('[data-legal]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const docInfo = docs[el.dataset.legal];
      if (!docInfo) return;
      document.getElementById('legal-title').textContent = docInfo.title;
      document.getElementById('legal-body').innerHTML = docInfo.html;
      document.getElementById('legal-modal').classList.remove('hidden');
    });
  });
  document.getElementById('btn-close-legal')?.addEventListener('click', () => {
    document.getElementById('legal-modal')?.classList.add('hidden');
  });
}

async function initClaimMode() {
  let claimMode = 'sale';
  let verifiedClaimCreds = null;
  let pendingLicenseActivation = false;

  const tabSale = document.getElementById('tab-sale-email');
  const tabLicense = document.getElementById('tab-license-key');
  const panelSale = document.getElementById('panel-sale-email');
  const panelLicense = document.getElementById('panel-license-key');
  const saleInput = document.getElementById('claim-sale-id');
  const emailInput = document.getElementById('claim-email');
  const keyInput = document.getElementById('claim-license-key');

  function setClaimTab(mode) {
    claimMode = mode === 'license' ? 'license' : 'sale';
    if (claimMode === 'license') {
      tabSale?.classList.remove('active');
      tabLicense?.classList.add('active');
      tabSale?.setAttribute('aria-selected', 'false');
      tabLicense?.setAttribute('aria-selected', 'true');
      panelSale?.classList.add('hidden');
      panelLicense?.classList.remove('hidden');
    } else {
      tabLicense?.classList.remove('active');
      tabSale?.classList.add('active');
      tabLicense?.setAttribute('aria-selected', 'false');
      tabSale?.setAttribute('aria-selected', 'true');
      panelLicense?.classList.add('hidden');
      panelSale?.classList.remove('hidden');
    }
  }

  tabSale?.addEventListener('click', () => setClaimTab('sale'));
  tabLicense?.addEventListener('click', () => setClaimTab('license'));

  const params = new URLSearchParams(window.location.search);
  const qSaleId = params.get('saleId') || params.get('sale_id') || '';
  const qEmail = params.get('email') || '';
  const qKey = params.get('licenseKey') || params.get('license_key') || '';
  if (qSaleId && saleInput) saleInput.value = qSaleId;
  if (qEmail && emailInput) emailInput.value = qEmail;
  if (qKey && keyInput) {
    keyInput.value = qKey;
    if (!qSaleId) setClaimTab('license');
  }

  async function verifyClaimOrder() {
    clearGlobalAlert();
    const payload = claimMode === 'license'
      ? { licenseKey: keyInput?.value.trim() || '' }
      : { saleId: saleInput?.value.trim() || '', email: emailInput?.value.trim() || '' };

    const btn = document.getElementById('btn-claim-verify');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Verifying...';
    }

    try {
      const headers = { 'Content-Type': 'application/json' };
      if (auth.currentUser) {
        const idToken = await auth.currentUser.getIdToken();
        headers.Authorization = `Bearer ${idToken}`;
      }

      const resp = await fetch('/api/claim/verify', {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Could not verify purchase.');
      }

      verifiedClaimCreds = {
        ...payload,
        ...(data.saleId ? { saleId: data.saleId } : {}),
        ...(data.email ? { email: data.email } : {})
      };

      const resultCard = document.getElementById('claim-result');
      const resultBadge = document.getElementById('claim-result-badge');
      const resultTitle = document.getElementById('claim-result-title');
      const resultDesc = document.getElementById('claim-result-desc');
      const dlBox = document.getElementById('claim-download-box');
      const licBox = document.getElementById('claim-license-box');
      const briefBox = document.getElementById('claim-brief-box');

      dlBox?.classList.add('hidden');
      licBox?.classList.add('hidden');
      briefBox?.classList.add('hidden');
      resultCard?.classList.remove('hidden');

      if (resultTitle) resultTitle.textContent = data.title || 'Order Verified';

      if (data.kind === 'download') {
        pendingLicenseActivation = false;
        if (resultBadge) resultBadge.textContent = 'Download Ready';
        if (resultDesc) resultDesc.textContent = `Your order for ${data.title || 'your digital kit'} is verified. Download the complete ZIP archive below (Pack 01–05 & All-Access Bundle supported).`;
        const dlLink = document.getElementById('claim-download-link');
        const dlName = document.getElementById('claim-download-filename');
        if (dlLink) dlLink.href = data.downloadUrl;
        if (dlName) dlName.textContent = data.filename || '';
        dlBox?.classList.remove('hidden');
      } else if (data.kind === 'license') {
        licBox?.classList.remove('hidden');
        const signInPrompt = document.getElementById('claim-license-signin-prompt');
        const activatedBox = document.getElementById('claim-license-activated');

        if (data.activated) {
          pendingLicenseActivation = false;
          if (resultBadge) resultBadge.textContent = `${String(data.tier || '').toUpperCase()} Activated`;
          if (resultDesc) resultDesc.textContent = 'Your ActionBridge license has been bound to your signed-in account.';
          signInPrompt?.classList.add('hidden');
          activatedBox?.classList.remove('hidden');
          const autoCount = Array.isArray(data.autoPublished) ? data.autoPublished.length : 0;
          const summaryEl = document.getElementById('claim-license-summary');
          if (summaryEl) {
            summaryEl.textContent = `Plan: ${String(data.tier || '').toUpperCase()} (up to ${data.maxBridges} published bridge(s)).${autoCount ? ` ${autoCount} draft bridge(s) were auto-published.` : ''}`;
          }
          showGlobalAlert('ActionBridge license activated!', 'success');
        } else {
          pendingLicenseActivation = true;
          if (resultBadge) resultBadge.textContent = 'Sign-In Required';
          if (resultDesc) resultDesc.textContent = data.message || 'Purchase verified. Sign in with Google below to activate your account.';
          activatedBox?.classList.add('hidden');
          signInPrompt?.classList.remove('hidden');
        }
      } else if (data.kind === 'custom_anim') {
        pendingLicenseActivation = false;
        if (resultBadge) resultBadge.textContent = 'Custom Brief Ready';
        if (resultDesc) resultDesc.textContent = 'Submit your physics/math topic and visual preferences below. We reply within 24h via yibai2175@gmail.com.';
        const briefEmail = document.getElementById('brief-contact-email');
        if (briefEmail && !briefEmail.value) {
          briefEmail.value = data.email || payload.email || currentUser?.email || '';
        }
        document.getElementById('brief-confirmation')?.classList.add('hidden');
        briefBox?.classList.remove('hidden');
      }
    } catch (err) {
      showGlobalAlert(err.message || 'Verification failed.', 'error');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Verify Order';
      }
    }
  }

  onAuthStateChanged(auth, (user) => {
    unsubEntitlement?.();
    unsubEntitlement = null;
    currentUser = user;
    currentEntitlement = null;
    updateAuthUI();

    if (user) {
      unsubEntitlement = onSnapshot(
        doc(db, 'entitlements', user.uid),
        (snap) => {
          currentEntitlement = snap.exists() ? snap.data() : null;
          updateAuthUI();
        },
        () => {}
      );
      if (pendingLicenseActivation && verifiedClaimCreds) {
        verifyClaimOrder();
      }
    }
  });

  document.getElementById('auth-btn')?.addEventListener('click', () => {
    if (auth.currentUser) signOut(auth);
    else signInWithGoogle();
  });

  document.getElementById('btn-claim-signin-activate')?.addEventListener('click', async () => {
    try {
      if (auth.currentUser && verifiedClaimCreds) {
        await verifyClaimOrder();
        return;
      }
      if (verifiedClaimCreds) {
        pendingLicenseActivation = true;
      }
      await signInWithGoogle();
    } catch {
      // Alert already shown by signInWithGoogle
    }
  });

  document.getElementById('claim-verify-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    await verifyClaimOrder();
  });

  document.getElementById('custom-brief-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearGlobalAlert();
    if (!verifiedClaimCreds) {
      showGlobalAlert('Please verify your order first.', 'error');
      return;
    }

    const submitBtn = document.getElementById('btn-submit-brief');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';
    }

    try {
      const payload = {
        ...verifiedClaimCreds,
        contactEmail: document.getElementById('brief-contact-email')?.value.trim() || '',
        durationTarget: document.getElementById('brief-duration')?.value || '15s Starter ($79)',
        aspect: document.getElementById('brief-aspect')?.value || '16:9',
        topic: document.getElementById('brief-topic')?.value.trim() || '',
        notes: document.getElementById('brief-notes')?.value.trim() || ''
      };

      const resp = await fetch('/api/claim/custom-brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Failed to submit project brief.');
      }

      const conf = document.getElementById('brief-confirmation');
      if (conf) {
        conf.textContent = `Brief received (Order ref: ${data.orderId}). We will reply to ${payload.contactEmail} within 24h via yibai2175@gmail.com with your initial visual preview.`;
        conf.classList.remove('hidden');
      }
      showGlobalAlert('Custom animation brief submitted successfully!', 'success');
    } catch (err) {
      showGlobalAlert(err.message || 'Could not submit brief.', 'error');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Custom Animation Brief';
      }
    }
  });
}

async function boot() {
  const cfgResp = await fetch('/firebase-config.json');
  const firebaseConfig = await cfgResp.json();
  if (firebaseConfig.catalog) {
    catalogConfig = firebaseConfig.catalog;
    const buyPass = document.getElementById('buy-pass-link');
    const gatePass = document.getElementById('gate-buy-pass');
    const buyPro = document.getElementById('buy-pro-link');
    if (buyPass) buyPass.href = catalogConfig.passUrl;
    if (gatePass) gatePass.href = catalogConfig.passUrl;
    if (buyPro) buyPro.href = catalogConfig.proUrl;
  }

  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

  setupLegalModal();

  if (window.location.pathname === '/claim' || window.location.pathname === '/claim/' || document.getElementById('claim-view')) {
    await initClaimMode();
    return;
  }

  const portalMatch = window.location.pathname.match(/^\/p\/([a-z0-9-]+)$/i);
  if (portalMatch) {
    await initPortalMode(portalMatch[1].toLowerCase());
    return;
  }

  onAuthStateChanged(auth, (user) => {
    unsubBridges?.();
    unsubBridges = null;
    unsubEntitlement?.();
    unsubEntitlement = null;
    currentUser = user;
    currentEntitlement = null;
    updateAuthUI();

    if (!user) {
      renderSavedBridges([]);
      return;
    }

    unsubBridges = onSnapshot(
      query(collection(db, 'bridges'), where('ownerId', '==', user.uid)),
      (snap) => {
        const items = snap.docs.map((d) => ({ id: d.id, data: d.data() }));
        renderSavedBridges(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'bridges')
    );

    unsubEntitlement = onSnapshot(
      doc(db, 'entitlements', user.uid),
      (snap) => {
        currentEntitlement = snap.exists() ? snap.data() : null;
        updateAuthUI();
      },
      (err) => handleFirestoreError(err, OperationType.GET, `entitlements/${user.uid}`)
    );
  });

  document.getElementById('auth-btn').addEventListener('click', () => {
    if (auth.currentUser) signOut(auth);
    else signInWithGoogle();
  });

  document.getElementById('preset-gpt').addEventListener('click', () => {
    document.getElementById('input-title').value = PRESET_GPT.title;
    document.getElementById('input-source').value = PRESET_GPT.sourceType;
    document.getElementById('input-legacy-link').value = PRESET_GPT.legacyLink;
    document.getElementById('input-prompt').value = PRESET_GPT.systemPrompt;
    document.getElementById('input-openapi').value = PRESET_GPT.openapiRaw;
    runDiagnostic();
  });

  document.getElementById('preset-gem').addEventListener('click', () => {
    document.getElementById('input-title').value = PRESET_GEM.title;
    document.getElementById('input-source').value = PRESET_GEM.sourceType;
    document.getElementById('input-legacy-link').value = PRESET_GEM.legacyLink;
    document.getElementById('input-prompt').value = PRESET_GEM.systemPrompt;
    document.getElementById('input-openapi').value = PRESET_GEM.openapiRaw;
    runDiagnostic();
  });

  document.getElementById('preset-ref')?.addEventListener('click', () => {
    document.getElementById('input-title').value = PRESET_REF.title;
    document.getElementById('input-source').value = PRESET_REF.sourceType;
    document.getElementById('input-legacy-link').value = PRESET_REF.legacyLink;
    document.getElementById('input-prompt').value = PRESET_REF.systemPrompt;
    document.getElementById('input-openapi').value = PRESET_REF.openapiRaw;
    runDiagnostic();
  });

  document.getElementById('preset-stripe')?.addEventListener('click', () => {
    document.getElementById('input-title').value = PRESET_STRIPE.title;
    document.getElementById('input-source').value = PRESET_STRIPE.sourceType;
    document.getElementById('input-legacy-link').value = PRESET_STRIPE.legacyLink;
    document.getElementById('input-prompt').value = PRESET_STRIPE.systemPrompt;
    document.getElementById('input-openapi').value = PRESET_STRIPE.openapiRaw;
    runDiagnostic();
  });

  const setRpcTab = (tab) => {
    activeRpcTab = tab;
    const el = document.getElementById('mcp-rpc-preview');
    if (el && latestDiag) el.textContent = buildMcpRpcPayload(latestDiag, tab);
  };
  document.getElementById('rpc-btn-init')?.addEventListener('click', () => setRpcTab('init'));
  document.getElementById('rpc-btn-list')?.addEventListener('click', () => setRpcTab('list'));
  document.getElementById('rpc-btn-call')?.addEventListener('click', () => setRpcTab('call'));
  document.getElementById('btn-copy-rpc')?.addEventListener('click', async () => {
    const text = document.getElementById('mcp-rpc-preview')?.textContent || '';
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showGlobalAlert('Copied MCP JSON-RPC 2.0 payload to clipboard.', 'success');
    } catch {
      showGlobalAlert('Select and copy the JSON snippet from the preview box.', 'info');
    }
  });

  document.getElementById('btn-diagnose').addEventListener('click', runDiagnostic);
  document.getElementById('btn-save-bridge').addEventListener('click', saveCurrentBridge);
  document.getElementById('btn-export-bundle').addEventListener('click', (e) => {
    const id = e.currentTarget.dataset.bridgeId;
    if (id) openExportModal(id);
  });
  document.getElementById('btn-open-license').addEventListener('click', () => {
    document.getElementById('license-section')?.scrollIntoView({ behavior: 'smooth' });
    document.getElementById('license-key-input')?.focus();
  });
  document.getElementById('license-form').addEventListener('submit', activateLicense);
  document.getElementById('btn-close-bundle').addEventListener('click', () => {
    document.getElementById('bundle-modal').classList.add('hidden');
  });
  document.getElementById('btn-download-zip-bundle')?.addEventListener('click', () => {
    if (!latestBundle?.files) return;
    const blob = buildZipBlob(latestBundle.files);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${latestDiag?.slug || 'actionbridge'}-mcp-bundle.zip`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  });
  document.getElementById('btn-download-json-bundle').addEventListener('click', () => {
    if (!latestBundle) return;
    const blob = new Blob([JSON.stringify(latestBundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'actionbridge-mcp-bundle.json';
    a.click();
    URL.revokeObjectURL(url);
  });
}

boot().catch((err) => showGlobalAlert(err.message || 'Failed to initialize application', 'error'));
