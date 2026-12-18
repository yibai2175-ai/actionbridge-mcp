import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { initializeApp as initializeAdminApp, getApps as getAdminApps } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { getFirestore as getAdminFirestore } from 'firebase-admin/firestore';
import { diagnoseMigration, generateExportBundle, isSafePublicHttpsUrl } from './lib/diagnose.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const configPath = path.join(__dirname, 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));

const adminApp = getAdminApps().length
  ? getAdminApps()[0]
  : initializeAdminApp({ projectId: firebaseConfig.projectId });
const adminAuth = getAdminAuth(adminApp);
const adminDb = getAdminFirestore(adminApp, firebaseConfig.firestoreDatabaseId);

const GUMROAD_PRODUCTS = {
  pass: {
    id: process.env.GUMROAD_PASS_PRODUCT_ID || 'diOs6b4i7dlrrv9JR6XaiQ==',
    tier: 'pass',
    maxBridges: 1,
    checkoutUrl: 'https://yibai4.gumroad.com/l/axmezq',
    label: 'Migration & BYOK Portal Pass ($29)'
  },
  pro: {
    id: process.env.GUMROAD_PRO_PRODUCT_ID || 'AJHybQDeaCg-ddH27Sijow==',
    tier: 'pro',
    maxBridges: 10,
    checkoutUrl: 'https://yibai4.gumroad.com/l/yjrbd',
    label: 'Hosted Remote MCP Pro ($19/mo)'
  }
};

const ALLOWED_SOURCE_TYPES = new Set(['custom_gpt', 'gemini_gem', 'openapi_spec']);

const app = express();
app.set('trust proxy', true);
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

function getBaseUrl(req) {
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
  const host = req.headers['x-forwarded-host'] || req.get('host');
  return `${proto}://${host}`;
}

async function verifyBearerUser(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const idToken = authHeader.slice(7).trim();
  if (!idToken) return null;
  return adminAuth.verifyIdToken(idToken);
}

function safeParseTools(raw) {
  try {
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function computeScopedSlug(baseSlug, uid) {
  const tag = crypto.createHash('sha256').update(String(uid)).digest('hex').slice(0, 8);
  const cleanBase = String(baseSlug || '').slice(0, 62).replace(/-+$/g, '') || 'bridge';
  return `${cleanBase}-${tag}`;
}

function isValidDocId(id) {
  return Boolean(id && typeof id === 'string' && id !== '.' && id !== '..' && !id.includes('/') && id.length <= 128);
}

async function verifyOwnerServingAllowance(ownerId, { requirePro = false } = {}) {
  if (!isValidDocId(ownerId)) {
    return { ok: false, status: 402, reason: 'inactive' };
  }
  const entSnap = await adminDb.collection('entitlements').doc(ownerId).get();
  const ent = entSnap.exists ? entSnap.data() : null;
  if (!ent?.active) {
    return { ok: false, status: 402, reason: 'inactive' };
  }
  if (requirePro && ent.tier !== 'pro') {
    return { ok: false, status: 402, reason: 'pro_required' };
  }
  const maxBridges = Number(ent.maxBridges || 0);
  const ownedSnap = await adminDb
    .collection('bridges')
    .where('ownerId', '==', ownerId)
    .get();
  const publishedCount = ownedSnap.docs.filter((d) => {
    const data = d.data();
    return Boolean(data.isPublicPortal || data.isHostedMcp);
  }).length;
  if (publishedCount > maxBridges) {
    return { ok: false, status: 402, reason: 'quota_exceeded', maxBridges, publishedCount };
  }
  return { ok: true, entitlement: ent };
}

async function verifyGumroadLicense(productId, licenseKey) {
  const params = new URLSearchParams({
    product_id: productId,
    license_key: licenseKey,
    increment_uses_count: 'true'
  });
  const resp = await fetch('https://api.gumroad.com/v2/licenses/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString()
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.success) return { valid: false, message: data.message || 'License check failed' };
  const p = data.purchase || {};
  if (p.refunded || p.chargebacked || p.disputed || p.subscription_ended_at || p.subscription_cancelled_at) {
    return { valid: false, message: 'This purchase or subscription is no longer active.' };
  }
  return { valid: true, purchase: p };
}

function resolveUpstreamUrl(baseUrl, tool, rawArgs = {}) {
  const safeBase = isSafePublicHttpsUrl(baseUrl);
  if (!safeBase.ok) {
    throw new Error(safeBase.reason);
  }
  const args = rawArgs && typeof rawArgs === 'object' && !Array.isArray(rawArgs) ? { ...rawArgs } : {};
  let targetPath = String(tool.path || '/');
  const query = new URLSearchParams();
  for (const p of tool.paramLocations || []) {
    if (args[p.name] === undefined || args[p.name] === null) continue;
    if (p.in === 'path') {
      targetPath = targetPath.replace(`{${p.name}}`, encodeURIComponent(String(args[p.name])));
      delete args[p.name];
    } else if (p.in === 'query') {
      query.set(p.name, String(args[p.name]));
      delete args[p.name];
    }
  }
  const cleanPath = targetPath.startsWith('/') ? targetPath : `/${targetPath}`;
  const qs = query.toString();
  const fullUrl = `${safeBase.url}${cleanPath}${qs ? `?${qs}` : ''}`;
  const recheck = isSafePublicHttpsUrl(fullUrl);
  if (!recheck.ok) throw new Error(recheck.reason);
  return { fullUrl, remainingArgs: args };
}

// Public web SDK config & store catalog
app.get('/firebase-config.json', (_req, res) => {
  res.json({
    ...firebaseConfig,
    catalog: {
      passUrl: GUMROAD_PRODUCTS.pass.checkoutUrl,
      proUrl: GUMROAD_PRODUCTS.pro.checkoutUrl
    }
  });
});

// RFC 9728 Protected Resource Metadata
app.get('/.well-known/oauth-protected-resource', (req, res) => {
  const origin = getBaseUrl(req);
  res.json({
    resource: `${origin}/mcp`,
    authorization_servers: [origin],
    bearer_methods_supported: ['header'],
    scopes_supported: ['mcp:tools', 'mcp:prompts']
  });
});

// Free 30-second diagnostic endpoint (no login required)
app.post('/api/diagnose', (req, res) => {
  try {
    const { title = '', sourceType = 'custom_gpt', systemPrompt = '', openapiRaw = '', legacyLink = '' } = req.body || {};
    if (String(openapiRaw).length > 120000 || String(systemPrompt).length > 24000) {
      return res.status(400).json({ error: 'Input exceeds maximum allowed payload size.' });
    }
    const result = diagnoseMigration({ title, sourceType, systemPrompt, openapiRaw, legacyLink });
    return res.json(result);
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Diagnostic failed' });
  }
});

// Authenticated bridge creation/update -> server-enforced schema, scoped slug, and entitlements
app.post('/api/bridges', async (req, res) => {
  let decoded;
  try {
    decoded = await verifyBearerUser(req);
  } catch {
    return res.status(401).json({ error: 'Invalid authentication token.' });
  }
  if (!decoded) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  const body = req.body || {};
  const rawTitle = String(body.title ?? '');
  const rawSourceType = body.sourceType === undefined || body.sourceType === '' ? 'custom_gpt' : String(body.sourceType);
  const rawLegacyLink = String(body.legacyLink ?? '');
  const rawSystemPrompt = String(body.systemPrompt ?? '');
  const rawOpenapi = String(body.openapiRaw ?? '');

  if (rawTitle.length > 120) {
    return res.status(400).json({ error: 'Title exceeds maximum allowed length of 120 characters.' });
  }
  if (!ALLOWED_SOURCE_TYPES.has(rawSourceType)) {
    return res.status(400).json({ error: 'Invalid sourceType. Expected custom_gpt, gemini_gem, or openapi_spec.' });
  }
  if (rawSystemPrompt.length > 24000) {
    return res.status(400).json({ error: 'System prompt exceeds maximum allowed length of 24000 characters.' });
  }
  if (rawOpenapi.length > 120000) {
    return res.status(400).json({ error: 'OpenAPI schema exceeds maximum allowed length of 120000 characters.' });
  }
  if (rawLegacyLink.length > 2048) {
    return res.status(400).json({ error: 'Legacy link exceeds maximum allowed length.' });
  }

  let diag;
  try {
    diag = diagnoseMigration({
      title: rawTitle.trim(),
      sourceType: rawSourceType,
      systemPrompt: rawSystemPrompt,
      openapiRaw: rawOpenapi,
      legacyLink: rawLegacyLink.trim()
    });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Diagnostic failed.' });
  }

  const safeUp = diag.upstreamBaseUrl ? isSafePublicHttpsUrl(diag.upstreamBaseUrl) : { ok: false };
  const cleanUpstream = safeUp.ok ? safeUp.url : '';
  if (cleanUpstream.length > 512) {
    return res.status(400).json({ error: 'Upstream base URL exceeds maximum length of 512 characters.' });
  }

  const toolsSummary = JSON.stringify(diag.tools || []);
  if (toolsSummary.length > 120000) {
    return res.status(400).json({ error: 'Extracted tools schema exceeds maximum allowed size of 120000 bytes.' });
  }

  const skillMd = String(diag.skillMd || '').slice(0, 48000);
  const resolvedTitle = (String(diag.title || '').trim() || 'Migrated Assistant').slice(0, 120);
  const scopedSlug = computeScopedSlug(diag.slug, decoded.uid);
  const bridgeId = scopedSlug;
  const wantPortal = Boolean(body.isPublicPortal);
  const wantMcp = Boolean(body.isHostedMcp);

  try {
    const result = await adminDb.runTransaction(async (tx) => {
      const bridgeRef = adminDb.collection('bridges').doc(bridgeId);
      const entRef = adminDb.collection('entitlements').doc(decoded.uid);
      const ownedQuery = adminDb.collection('bridges').where('ownerId', '==', decoded.uid);

      const existingSnap = await tx.get(bridgeRef);
      if (existingSnap.exists && existingSnap.data()?.ownerId !== decoded.uid) {
        const err = new Error('Forbidden: bridge identifier belongs to another owner.');
        err.status = 403;
        throw err;
      }

      const entSnap = await tx.get(entRef);
      const ownedSnap = await tx.get(ownedQuery);

      const ent = entSnap.exists ? entSnap.data() : null;
      const hasActive = Boolean(ent?.active);
      const isPro = hasActive && ent?.tier === 'pro';
      const maxBridges = hasActive ? Number(ent?.maxBridges || 0) : 0;

      let isPublicPortal = wantPortal;
      let isHostedMcp = wantMcp;
      let notice = '';

      if (!hasActive) {
        isPublicPortal = false;
        isHostedMcp = false;
        notice = 'Saved as draft. Activate a Migration Pass ($29) or Hosted Pro ($19/mo) license key to publish live endpoints & download the OAuth 2.1 bundle.';
      } else {
        if (isHostedMcp && !isPro) {
          isHostedMcp = false;
          notice = isPublicPortal
            ? 'Bridge saved with BYOK Portal live. Hosted Remote /mcp requires Hosted Pro ($19/mo), so Hosted MCP was disabled.'
            : 'Bridge saved as draft. Hosted Remote /mcp requires Hosted Pro ($19/mo).';
        }
        if (isPublicPortal || isHostedMcp) {
          const otherPublished = ownedSnap.docs.filter((d) => {
            if (d.id === bridgeId) return false;
            const data = d.data();
            return Boolean(data.isPublicPortal || data.isHostedMcp);
          }).length;
          if (otherPublished >= maxBridges) {
            const err = new Error(
              `Your ${String(ent?.tier || 'current').toUpperCase()} plan allows up to ${maxBridges} published bridge(s). Unpublish an existing bridge or upgrade to Hosted Pro ($19/mo).`
            );
            err.status = 402;
            throw err;
          }
        }
        if (!notice) {
          notice = (isPublicPortal || isHostedMcp)
            ? `Saved & published "${resolvedTitle}" (${[isPublicPortal ? 'BYOK Portal' : '', isHostedMcp ? 'Hosted MCP' : ''].filter(Boolean).join(' + ')}).`
            : `Saved "${resolvedTitle}" as draft.`;
        }
      }

      const now = new Date().toISOString();
      const createdAt = existingSnap.exists && existingSnap.data()?.createdAt
        ? String(existingSnap.data().createdAt)
        : now;

      const bridge = {
        ownerId: decoded.uid,
        slug: scopedSlug,
        title: resolvedTitle,
        sourceType: rawSourceType,
        systemPrompt: rawSystemPrompt,
        openapiRaw: rawOpenapi,
        upstreamBaseUrl: cleanUpstream,
        toolsSummary,
        skillMd,
        score: Number(diag.score),
        isPublicPortal,
        isHostedMcp,
        createdAt,
        updatedAt: now
      };

      tx.set(bridgeRef, bridge);
      return { bridgeId, bridge, notice };
    });

    return res.json(result);
  } catch (err) {
    if (err && typeof err.status === 'number') {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Save bridge error:', err);
    return res.status(500).json({ error: 'Failed to save bridge.' });
  }
});

// Toggle publish status for an owned bridge with entitlement & quota enforcement
app.post('/api/bridges/:bridgeId/publish', async (req, res) => {
  let decoded;
  try {
    decoded = await verifyBearerUser(req);
  } catch {
    return res.status(401).json({ error: 'Invalid authentication token.' });
  }
  if (!decoded) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  const bridgeId = String(req.params.bridgeId || '').trim();
  if (!isValidDocId(bridgeId)) {
    return res.status(400).json({ error: 'Invalid bridgeId.' });
  }

  try {
    const result = await adminDb.runTransaction(async (tx) => {
      const bridgeRef = adminDb.collection('bridges').doc(bridgeId);
      const entRef = adminDb.collection('entitlements').doc(decoded.uid);
      const ownedQuery = adminDb.collection('bridges').where('ownerId', '==', decoded.uid);

      const bridgeSnap = await tx.get(bridgeRef);
      if (!bridgeSnap.exists) {
        const err = new Error('Bridge not found.');
        err.status = 404;
        throw err;
      }

      const existing = bridgeSnap.data();
      if (existing.ownerId !== decoded.uid) {
        const err = new Error('Forbidden.');
        err.status = 403;
        throw err;
      }

      const entSnap = await tx.get(entRef);
      const ownedSnap = await tx.get(ownedQuery);

      const ent = entSnap.exists ? entSnap.data() : null;
      const hasActive = Boolean(ent?.active);
      const isPro = hasActive && ent?.tier === 'pro';
      const maxBridges = hasActive ? Number(ent?.maxBridges || 0) : 0;

      const hasExplicitPortal = typeof req.body?.isPublicPortal === 'boolean';
      const hasExplicitMcp = typeof req.body?.isHostedMcp === 'boolean';

      let nextPortal;
      let nextMcp;
      if (hasExplicitPortal || hasExplicitMcp) {
        nextPortal = hasExplicitPortal ? req.body.isPublicPortal : Boolean(existing.isPublicPortal);
        nextMcp = hasExplicitMcp ? req.body.isHostedMcp : Boolean(existing.isHostedMcp);
      } else {
        const isCurrentlyLive = Boolean(existing.isPublicPortal || existing.isHostedMcp);
        nextPortal = !isCurrentlyLive;
        nextMcp = !isCurrentlyLive && isPro;
      }

      if (nextPortal || nextMcp) {
        if (!hasActive) {
          const err = new Error('Active Migration Pass ($29) or Hosted Pro ($19/mo) required to publish bridges.');
          err.status = 402;
          throw err;
        }
        if (nextMcp && !isPro) {
          const err = new Error('Hosted Remote /mcp requires an active Hosted Remote MCP Pro ($19/mo) license.');
          err.status = 402;
          throw err;
        }
        const otherPublished = ownedSnap.docs.filter((d) => {
          if (d.id === bridgeId) return false;
          const data = d.data();
          return Boolean(data.isPublicPortal || data.isHostedMcp);
        }).length;
        if (otherPublished >= maxBridges) {
          const err = new Error(
            `Your ${String(ent?.tier || 'current').toUpperCase()} plan allows up to ${maxBridges} published bridge(s). Unpublish another bridge or upgrade to Hosted Pro ($19/mo).`
          );
          err.status = 402;
          throw err;
        }
      }

      const updatedAt = new Date().toISOString();
      tx.update(bridgeRef, {
        isPublicPortal: nextPortal,
        isHostedMcp: nextMcp,
        updatedAt
      });

      return {
        bridgeId,
        bridge: {
          ...existing,
          isPublicPortal: nextPortal,
          isHostedMcp: nextMcp,
          updatedAt
        }
      };
    });

    return res.json({ success: true, ...result });
  } catch (err) {
    if (err && typeof err.status === 'number') {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Publish toggle error:', err);
    return res.status(500).json({ error: 'Failed to update publish status.' });
  }
});

// Gumroad License Key verification -> writes server-controlled entitlements/{uid}
app.post('/api/license/verify', async (req, res) => {
  let decoded;
  try {
    decoded = await verifyBearerUser(req);
  } catch {
    return res.status(401).json({ error: 'Invalid authentication token.' });
  }
  if (!decoded) {
    return res.status(401).json({ error: 'Please sign in with Google before activating a license key.' });
  }

  const licenseKey = String(req.body?.licenseKey || '').trim();
  if (!licenseKey || licenseKey.length < 8 || licenseKey.length > 128) {
    return res.status(400).json({ error: 'Please provide a valid Gumroad License Key.' });
  }

  try {
    let matchedPlan = null;
    let lastErr = 'License key did not match any active ActionBridge MCP product.';

    for (const plan of [GUMROAD_PRODUCTS.pro, GUMROAD_PRODUCTS.pass]) {
      const check = await verifyGumroadLicense(plan.id, licenseKey);
      if (check.valid) {
        matchedPlan = plan;
        break;
      }
      if (check.message) lastErr = check.message;
    }

    if (!matchedPlan) {
      return res.status(402).json({ error: lastErr });
    }

    const entitlement = {
      uid: decoded.uid,
      tier: matchedPlan.tier,
      gumroadProductId: matchedPlan.id,
      licenseMask: `****-${licenseKey.slice(-6)}`,
      maxBridges: matchedPlan.maxBridges,
      active: true,
      activatedAt: new Date().toISOString()
    };

    await adminDb.collection('entitlements').doc(decoded.uid).set(entitlement, { merge: true });

    const bridgesSnap = await adminDb
      .collection('bridges')
      .where('ownerId', '==', decoded.uid)
      .get();
    const docs = bridgesSnap.docs;
    const anyPublished = docs.some((d) => {
      const data = d.data();
      return Boolean(data.isPublicPortal || data.isHostedMcp);
    });

    const autoPublished = [];
    if (!anyPublished && docs.length > 0) {
      const drafts = docs
        .slice()
        .sort((a, b) => String(b.data()?.updatedAt || '').localeCompare(String(a.data()?.updatedAt || '')))
        .slice(0, matchedPlan.maxBridges);

      const batch = adminDb.batch();
      const now = new Date().toISOString();
      for (const draftDoc of drafts) {
        batch.update(draftDoc.ref, {
          isPublicPortal: true,
          isHostedMcp: matchedPlan.tier === 'pro',
          updatedAt: now
        });
        autoPublished.push(draftDoc.id);
      }
      await batch.commit();
    }

    return res.json({ success: true, entitlement, autoPublished });
  } catch (err) {
    console.error('License verify error:', err);
    return res.status(502).json({ error: 'Unable to reach license verification gateway. Please retry.' });
  }
});

// Generate full SKILL.md + .mcp.json + Cloudflare Worker OAuth 2.1 bundle for paid owners
app.post('/api/export-bundle', async (req, res) => {
  let decoded;
  try {
    decoded = await verifyBearerUser(req);
  } catch {
    return res.status(401).json({ error: 'Invalid authentication token.' });
  }
  if (!decoded) return res.status(401).json({ error: 'Authentication required.' });

  const bridgeId = String(req.body?.bridgeId || '').trim();
  if (!isValidDocId(bridgeId)) return res.status(400).json({ error: 'bridgeId is required.' });

  try {
    const entSnap = await adminDb.collection('entitlements').doc(decoded.uid).get();
    if (!entSnap.exists || !entSnap.data()?.active) {
      return res.status(402).json({
        error: 'Active Migration Pass ($29) or Hosted Pro ($19/mo) required to download full OAuth 2.1 Worker bundles.',
        checkoutUrls: {
          pass: GUMROAD_PRODUCTS.pass.checkoutUrl,
          pro: GUMROAD_PRODUCTS.pro.checkoutUrl
        }
      });
    }

    const bridgeSnap = await adminDb.collection('bridges').doc(bridgeId).get();
    if (!bridgeSnap.exists) return res.status(404).json({ error: 'Bridge not found.' });
    const bridge = bridgeSnap.data();
    if (bridge.ownerId !== decoded.uid) return res.status(403).json({ error: 'Forbidden.' });

    const safeBridge = {
      ...bridge,
      toolsSummary: JSON.stringify(safeParseTools(bridge.toolsSummary))
    };
    const bundle = generateExportBundle({ bridge: safeBridge, baseServiceUrl: getBaseUrl(req) });
    return res.json(bundle);
  } catch (err) {
    console.error('Export bundle error:', err);
    return res.status(500).json({ error: 'Failed to generate export bundle.' });
  }
});

// Public BYOK portal metadata lookup
app.get('/api/portal/:slug', async (req, res) => {
  const slug = String(req.params.slug || '').trim().toLowerCase();
  if (!slug) return res.status(400).json({ error: 'Missing portal slug' });
  if (!isValidDocId(slug)) {
    return res.status(404).json({ error: 'Portal not found or currently private.' });
  }

  try {
    const bridgeSnap = await adminDb.collection('bridges').doc(slug).get();
    if (!bridgeSnap.exists || bridgeSnap.data()?.isPublicPortal !== true) {
      return res.status(404).json({ error: 'Portal not found or currently private.' });
    }
    const bridge = bridgeSnap.data();
    const allowance = await verifyOwnerServingAllowance(bridge.ownerId);
    if (!allowance.ok) {
      return res.status(402).json({
        error: allowance.reason === 'quota_exceeded'
          ? 'This portal owner has exceeded their plan bridge limit.'
          : 'This portal owner license is inactive.'
      });
    }

    const tools = safeParseTools(bridge.toolsSummary);
    const safeUp = bridge.upstreamBaseUrl ? isSafePublicHttpsUrl(bridge.upstreamBaseUrl) : { ok: false };
    return res.json({
      slug: bridge.slug,
      title: bridge.title,
      systemPrompt: bridge.systemPrompt,
      upstreamBaseUrl: safeUp.ok ? safeUp.url : '',
      tools: tools.map((t) => ({
        name: t.name,
        method: t.method,
        path: t.path,
        description: t.description,
        inputSchema: t.inputSchema,
        annotations: t.annotations
      }))
    });
  } catch (err) {
    console.error('Portal lookup error:', err);
    return res.status(500).json({ error: 'Failed to load portal.' });
  }
});

// Safe CORS-free proxy for live BYOK portal tool testing (read/non-destructive calls or explicit client opt-in)
app.post('/api/portal/:slug/tool', async (req, res) => {
  const slug = String(req.params.slug || '').trim().toLowerCase();
  if (!slug) return res.status(400).json({ error: 'Missing portal slug' });
  const { toolName, args = {}, upstreamBearer = '' } = req.body || {};
  if (!toolName) return res.status(400).json({ error: 'toolName required' });
  if (!isValidDocId(slug)) return res.status(404).json({ error: 'Portal not found.' });

  try {
    const bridgeSnap = await adminDb.collection('bridges').doc(slug).get();
    if (!bridgeSnap.exists || bridgeSnap.data()?.isPublicPortal !== true) {
      return res.status(404).json({ error: 'Portal not found.' });
    }
    const bridge = bridgeSnap.data();
    const allowance = await verifyOwnerServingAllowance(bridge.ownerId);
    if (!allowance.ok) {
      return res.status(402).json({
        error: allowance.reason === 'quota_exceeded'
          ? 'Portal owner exceeded plan bridge quota.'
          : 'Portal license inactive.'
      });
    }

    const tools = safeParseTools(bridge.toolsSummary);
    const tool = tools.find((t) => t.name === toolName);
    if (!tool) return res.status(404).json({ error: `Tool "${toolName}" not found in portal.` });

    try {
      const { fullUrl, remainingArgs } = resolveUpstreamUrl(bridge.upstreamBaseUrl, tool, args);
      const method = String(tool.method || 'GET').toUpperCase();
      const hasBody = ['POST', 'PUT', 'PATCH'].includes(method);
      const upstreamRes = await fetch(fullUrl, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(upstreamBearer ? { Authorization: `Bearer ${String(upstreamBearer).trim()}` } : {})
        },
        body: hasBody ? JSON.stringify(remainingArgs.body || remainingArgs) : undefined,
        signal: AbortSignal.timeout(12000)
      });
      const text = await upstreamRes.text();
      return res.status(200).json({
        ok: upstreamRes.ok,
        status: upstreamRes.status,
        output: text.slice(0, 20000)
      });
    } catch (err) {
      return res.status(400).json({ ok: false, error: err.message || 'Upstream invocation blocked' });
    }
  } catch (err) {
    console.error('Portal tool error:', err);
    return res.status(500).json({ ok: false, error: 'Failed to execute portal tool.' });
  }
});

// Streamable HTTP Remote MCP Server endpoint
app.all('/mcp/:slug', async (req, res) => {
  if (req.method === 'GET') {
    return res.json({
      transport: 'streamable-http',
      protocolVersion: '2026-06-18',
      endpoint: `${getBaseUrl(req)}/mcp/${req.params.slug}`,
      oauthMetadata: `${getBaseUrl(req)}/.well-known/oauth-protected-resource`
    });
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const slug = String(req.params.slug || '').trim().toLowerCase();
  const rpc = req.body || {};
  const rpcId = rpc.id ?? null;

  if (!isValidDocId(slug)) {
    return res.status(404).json({
      jsonrpc: '2.0',
      id: rpcId,
      error: { code: -32004, message: `Hosted MCP endpoint "${slug}" not found or disabled.` }
    });
  }

  try {
    const bridgeSnap = await adminDb.collection('bridges').doc(slug).get();
    if (!bridgeSnap.exists || bridgeSnap.data()?.isHostedMcp !== true) {
      return res.status(404).json({
        jsonrpc: '2.0',
        id: rpcId,
        error: { code: -32004, message: `Hosted MCP endpoint "${slug}" not found or disabled.` }
      });
    }

    const bridge = bridgeSnap.data();
    const allowance = await verifyOwnerServingAllowance(bridge.ownerId, { requirePro: true });
    if (!allowance.ok) {
      return res.status(402).json({
        jsonrpc: '2.0',
        id: rpcId,
        error: {
          code: -32002,
          message: allowance.reason === 'quota_exceeded'
            ? 'Hosted Remote /mcp owner exceeded plan bridge limit.'
            : 'Hosted Remote /mcp requires an active Hosted Remote MCP Pro ($19/mo) license.'
        }
      });
    }

    const tools = safeParseTools(bridge.toolsSummary);
    const method = rpc.method;

    if (method === 'initialize') {
      return res.json({
        jsonrpc: '2.0',
        id: rpcId,
        result: {
          protocolVersion: '2026-06-18',
          capabilities: { tools: {}, prompts: {} },
          serverInfo: { name: bridge.slug, version: '1.0.0' }
        }
      });
    }

    if (method === 'notifications/initialized' || method === 'ping') {
      return res.json({ jsonrpc: '2.0', id: rpcId, result: {} });
    }

    if (method === 'tools/list') {
      return res.json({
        jsonrpc: '2.0',
        id: rpcId,
        result: {
          tools: tools.map((t) => ({
            name: t.name,
            description: t.description,
            inputSchema: t.inputSchema,
            annotations: t.annotations
          }))
        }
      });
    }

    if (method === 'prompts/list') {
      return res.json({
        jsonrpc: '2.0',
        id: rpcId,
        result: {
          prompts: [{
            name: `${bridge.slug}_instructions`,
            description: `Core system instructions for ${bridge.title}`
          }]
        }
      });
    }

    if (method === 'prompts/get') {
      return res.json({
        jsonrpc: '2.0',
        id: rpcId,
        result: {
          description: bridge.title,
          messages: [{ role: 'user', content: { type: 'text', text: bridge.systemPrompt || '' } }]
        }
      });
    }

    if (method === 'tools/call') {
      const toolName = rpc.params?.name;
      const tool = tools.find((t) => t.name === toolName);
      if (!tool) {
        return res.json({
          jsonrpc: '2.0',
          id: rpcId,
          error: { code: -32601, message: `Unknown tool: ${toolName}` }
        });
      }
      try {
        const { fullUrl, remainingArgs } = resolveUpstreamUrl(bridge.upstreamBaseUrl, tool, rpc.params?.arguments || {});
        const upstreamAuth = req.headers['x-upstream-authorization'] || '';
        const httpMethod = String(tool.method || 'GET').toUpperCase();
        const hasBody = ['POST', 'PUT', 'PATCH'].includes(httpMethod);
        const upstreamRes = await fetch(fullUrl, {
          method: httpMethod,
          headers: {
            'Content-Type': 'application/json',
            ...(upstreamAuth ? { Authorization: String(upstreamAuth) } : {})
          },
          body: hasBody ? JSON.stringify(remainingArgs.body || remainingArgs) : undefined,
          signal: AbortSignal.timeout(12000)
        });
        const text = await upstreamRes.text();
        return res.json({
          jsonrpc: '2.0',
          id: rpcId,
          result: {
            content: [{ type: 'text', text: text.slice(0, 20000) }],
            isError: !upstreamRes.ok
          }
        });
      } catch (err) {
        return res.json({
          jsonrpc: '2.0',
          id: rpcId,
          result: {
            content: [{ type: 'text', text: `Upstream call error: ${err.message}` }],
            isError: true
          }
        });
      }
    }

    return res.json({
      jsonrpc: '2.0',
      id: rpcId,
      error: { code: -32601, message: `Unsupported JSON-RPC method: ${method}` }
    });
  } catch (err) {
    console.error('MCP route error:', err);
    return res.status(500).json({
      jsonrpc: '2.0',
      id: rpcId,
      error: { code: -32603, message: 'Internal server error' }
    });
  }
});

// Serve index.html for main app and /p/:slug BYOK client portals
app.get('/p/:slug', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const port = Number(process.env.PORT || 8080);
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

app.listen(port, host, () => {
  console.log(`ActionBridge MCP listening on http://localhost:${port}`);
});
