import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { initializeApp as initializeAdminApp, getApps as getAdminApps } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { getFirestore as getAdminFirestore } from 'firebase-admin/firestore';
import { diagnoseMigration, generateExportBundle, isSafePublicHttpsUrl, parseSpec } from './lib/diagnose.mjs';
import { auditPhysicsLatex, autoFixPhysicsLatex } from './lib/latex-audit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const configPath = path.join(__dirname, 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));

const adminApp = getAdminApps().length
  ? getAdminApps()[0]
  : initializeAdminApp({ projectId: firebaseConfig.projectId });
const adminAuth = getAdminAuth(adminApp);
const adminDb = getAdminFirestore(adminApp, firebaseConfig.firestoreDatabaseId);

const PRIVATE_VAULT_DIR = path.resolve(__dirname, 'private_vault');
const DEFAULT_GUMROAD_SELLER_ID = 'FpKkXkV6BZ8k9po1NXuLGA==';

const DOWNLOADABLE_PRODUCT_KEYS = new Set([
  'pack01',
  'pack02',
  'pack03',
  'pack04',
  'pack05',
  'bundle_all',
  'starter_free',
  'pack06_mcp_kit'
]);

const GUMROAD_PRODUCTS = {
  pass: {
    key: 'pass',
    id: process.env.GUMROAD_PASS_PRODUCT_ID || 'diOs6b4i7dlrrv9JR6XaiQ==',
    kind: 'license',
    tier: 'pass',
    maxBridges: 1,
    checkoutUrl: 'https://yibai4.gumroad.com/l/axmezq',
    label: 'Migration & BYOK Portal Pass ($29)'
  },
  pro: {
    key: 'pro',
    id: process.env.GUMROAD_PRO_PRODUCT_ID || 'AJHybQDeaCg-ddH27Sijow==',
    kind: 'license',
    tier: 'pro',
    maxBridges: 10,
    checkoutUrl: 'https://yibai4.gumroad.com/l/yjrbd',
    label: 'Hosted Remote MCP Pro ($19 One-Time)'
  },
  pack01: {
    key: 'pack01',
    id: process.env.GUMROAD_PACK01_PRODUCT_ID || 'ElUWO4hyK1BDCh7FZZyFLQ==',
    kind: 'download',
    file: 'Pack_01_v4_1_Clean.zip',
    checkoutUrl: 'https://yibai4.gumroad.com/l/zndgil',
    label: 'STEM Visual Explainer Kit v4.1 — 10 Dual-Theme Scenes ($29 / $19 w/ EARLY19)'
  },
  pack02: {
    key: 'pack02',
    id: process.env.GUMROAD_PACK02_PRODUCT_ID || '_j1ku2LxdMDydXkNxFi7bg==',
    kind: 'download',
    file: 'Pack_02_v4_1_Clean.zip',
    checkoutUrl: 'https://yibai4.gumroad.com/l/lekie',
    label: 'AI Physics Referee Cross-Audit & SymPy Suite v4.1 ($24, 8 Suites + arXiv Preflight)'
  },
  pack03: {
    key: 'pack03',
    id: process.env.GUMROAD_PACK03_PRODUCT_ID || 'nyDGmFZYIn5jFoN8lrgLXw==',
    kind: 'download',
    file: 'Pack_03_v4_1_Clean.zip',
    checkoutUrl: 'https://yibai4.gumroad.com/l/nvhfdx',
    label: 'Visual Algorithms & Quantum Wave Python Source Suite v4.1 (9 Scenes — Pack 03)'
  },
  pack04: {
    key: 'pack04',
    id: process.env.GUMROAD_PACK04_PRODUCT_ID || 'P8RbxPjFFwpwf7fzOMmdCA==',
    kind: 'download',
    file: 'Pack_04_v4_1_Clean.zip',
    checkoutUrl: 'https://yibai4.gumroad.com/l/evgdqu',
    label: 'AP/IB/Olympiad Physics & Calculus LaTeX + Python Visual Kit v4.1 (Pack 04 — 8 Workbooks)'
  },
  pack05: {
    key: 'pack05',
    id: process.env.GUMROAD_PACK05_PRODUCT_ID || 'CgPdiC0fX_0FhPp7l1J4_A==',
    kind: 'download',
    file: 'Pack_05_v4_1_Clean.zip',
    checkoutUrl: 'https://yibai4.gumroad.com/l/gngmvv',
    label: 'British-Editorial & Neon Cinema PPTX Motion Deck Pack v4.1 (Pack 05 — 5 Decks / 432 Anims)'
  },
  bundle_all: {
    key: 'bundle_all',
    id: process.env.GUMROAD_BUNDLE_ALL_PRODUCT_ID || 'vJZNGHQfZDR_9YvlYqAmXw==',
    kind: 'download',
    file: 'Bundle_v6_5_Clean.zip',
    checkoutUrl: 'https://yibai4.gumroad.com/l/hrtmnw',
    label: 'Yibai Studio All-Access Mega-Bundle v6.5 (Packs 01-06 — 24 Pack 06 Modules / 22 Servers / 66 Tools)'
  },
  custom_anim: {
    key: 'custom_anim',
    id: process.env.GUMROAD_CUSTOM_ANIM_PRODUCT_ID || 'PL6yvnR75WaBASAl-aPXOA==',
    kind: 'custom_anim',
    checkoutUrl: 'https://yibai4.gumroad.com/l/kodakm',
    label: '48h Custom Equation-Driven STEM Animation ($79 Starter / $149 Lecture Cut)'
  },
  starter_free: {
    key: 'starter_free',
    id: process.env.GUMROAD_STARTER_FREE_PRODUCT_ID || 'JKEyaLsIdcRa68m-zQzfdQ==',
    kind: 'download',
    file: 'Starter_Free_v6_1.zip',
    checkoutUrl: 'https://yibai4.gumroad.com/l/adsbb',
    label: 'Free Python STEM & OAuth 2.1 MCP Starter Pack v6.1 (10-Scene Colab + MCP Audits, $0+)'
  },
  pack06_mcp_kit: {
    key: 'pack06_mcp_kit',
    id: process.env.GUMROAD_PACK06_PRODUCT_ID || 'ICq9fYRn8FDi0sXCRSBgTA==',
    kind: 'download',
    file: 'Pack_06_v7_2_Clean.zip',
    checkoutUrl: 'https://yibai4.gumroad.com/l/wzhtph',
    label: '2026 Production MCP & OAuth 2.1 Server Starter Kit v7.2 (24 Modules / 22 Servers / 66 Tools — Pack 06)'
  },
  mcp_migration_sprint: {
    key: 'mcp_migration_sprint',
    id: process.env.GUMROAD_SPRINT_PRODUCT_ID || 'IbN1ms81BUHH0vnfCgf_Fw==',
    kind: 'custom_anim',
    checkoutUrl: 'https://yibai4.gumroad.com/l/tzjabr',
    label: '48h Done-For-You Custom GPT / Gemini Gem → OAuth 2.1 MCP Migration Sprint ($149)'
  }
};

function findGumroadProductById(productId) {
  const pid = String(productId || '').trim();
  if (!pid) return null;
  return Object.values(GUMROAD_PRODUCTS).find((p) => p.id === pid) || null;
}

const ALLOWED_SOURCE_TYPES = new Set(['custom_gpt', 'gemini_gem', 'openapi_spec']);

const app = express();
app.set('trust proxy', true);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '256kb' }));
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
  return Boolean(
    id &&
    typeof id === 'string' &&
    id !== '.' &&
    id !== '..' &&
    !id.includes('/') &&
    !/^__.*__$/.test(id) &&
    id.length <= 128
  );
}

function safeEqualStr(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function isTruthyFlag(val) {
  if (val === true || val === 1) return true;
  if (typeof val === 'string') {
    const norm = val.trim().toLowerCase();
    return norm === 'true' || norm === '1' || norm === 'yes';
  }
  return false;
}

function signDownloadToken({ saleId = '', productKey, filename, exp }) {
  const secret = String(process.env.GUMROAD_WEBHOOK_KEY || '');
  if (!secret) {
    const err = new Error('Download signing service is not configured yet. Please contact yibai2175@gmail.com.');
    err.status = 503;
    throw err;
  }
  const key = String(productKey || '');
  const product = DOWNLOADABLE_PRODUCT_KEYS.has(key) ? GUMROAD_PRODUCTS[key] : null;
  if (!product || product.kind !== 'download' || !product.file || product.file !== String(filename || '')) {
    const err = new Error('Unauthorized downloadable product.');
    err.status = 400;
    throw err;
  }
  const safeName = path.basename(String(product.file));
  const resolvedPath = path.resolve(PRIVATE_VAULT_DIR, safeName);
  if (!safeName || safeName !== product.file || safeName.includes('..') || !resolvedPath.startsWith(PRIVATE_VAULT_DIR + path.sep) || !fs.existsSync(resolvedPath)) {
    const err = new Error('Requested archive is unavailable on server.');
    err.status = 404;
    throw err;
  }
  const expiresAt = Number.isFinite(exp) ? Number(exp) : Date.now() + 15 * 60 * 1000;
  const payload = {
    saleId: String(saleId || ''),
    productKey: key,
    filename: safeName,
    exp: expiresAt
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sigB64 = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
  return `${payloadB64}.${sigB64}`;
}

function verifyDownloadToken(token) {
  const secret = String(process.env.GUMROAD_WEBHOOK_KEY || '');
  if (!secret) {
    return { valid: false, reason: 'Download service is not configured.' };
  }
  if (typeof token !== 'string' || !token || token.length > 2048) {
    return { valid: false, reason: 'Invalid download token.' };
  }
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0 || dotIdx === token.length - 1 || token.indexOf('.', dotIdx + 1) !== -1) {
    return { valid: false, reason: 'Malformed download token.' };
  }
  const payloadB64 = token.slice(0, dotIdx);
  const sigB64 = token.slice(dotIdx + 1);
  const expectedSig = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
  if (!safeEqualStr(sigB64, expectedSig)) {
    return { valid: false, reason: 'Invalid download token signature.' };
  }
  let payload;
  try {
    payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
  } catch {
    return { valid: false, reason: 'Corrupt download token.' };
  }
  if (!payload || typeof payload !== 'object' || !Number.isFinite(payload.exp)) {
    return { valid: false, reason: 'Invalid token metadata.' };
  }
  if (Date.now() > payload.exp) {
    return { valid: false, reason: 'Download link has expired. Re-verify your order to generate a fresh link.' };
  }
  const key = String(payload.productKey || '');
  const product = DOWNLOADABLE_PRODUCT_KEYS.has(key) ? GUMROAD_PRODUCTS[key] : null;
  if (!product || product.kind !== 'download' || !product.file || product.file !== payload.filename) {
    return { valid: false, reason: 'Unauthorized product download token.' };
  }
  const safeName = path.basename(String(product.file));
  const resolvedPath = path.resolve(PRIVATE_VAULT_DIR, safeName);
  if (!safeName || safeName !== product.file || safeName.includes('..') || !resolvedPath.startsWith(PRIVATE_VAULT_DIR + path.sep) || !fs.existsSync(resolvedPath)) {
    return { valid: false, reason: 'Archive not found on server.' };
  }
  return { valid: true, payload, product };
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

async function verifyGumroadLicense(productId, licenseKey, { incrementUses = false } = {}) {
  const params = new URLSearchParams({
    product_id: productId,
    license_key: licenseKey,
    increment_uses_count: incrementUses ? 'true' : 'false'
  });
  const resp = await fetch('https://api.gumroad.com/v2/licenses/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
    signal: AbortSignal.timeout(10000)
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.success) return { valid: false, message: data.message || 'License check failed' };
  const p = data.purchase || {};
  if (p.refunded || p.chargebacked || p.disputed || p.subscription_ended_at || p.subscription_cancelled_at) {
    return { valid: false, message: 'This purchase or subscription is no longer active.' };
  }
  return { valid: true, purchase: p };
}

async function verifyPurchaseClaim({ email = '', saleId = '', licenseKey = '', productFilter = null, incrementUses = false } = {}) {
  let cleanEmail = String(email || '').trim().toLowerCase();
  let cleanSaleId = String(saleId || '').trim();
  let cleanLicenseKey = String(licenseKey || '').trim();

  if (!cleanSaleId && !cleanEmail && cleanLicenseKey.includes(':')) {
    const colonIdx = cleanLicenseKey.indexOf(':');
    const left = cleanLicenseKey.slice(0, colonIdx).trim().toLowerCase();
    const right = cleanLicenseKey.slice(colonIdx + 1).trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(left) && right) {
      cleanEmail = left;
      cleanSaleId = right;
      cleanLicenseKey = '';
    }
  }

  if (cleanSaleId || cleanEmail) {
    if (!cleanSaleId || !cleanEmail) {
      if (!cleanLicenseKey) {
        return { ok: false, status: 400, error: 'Please provide both Sale ID and Checkout Email, or a License Key.' };
      }
    } else {
      if (!isValidDocId(cleanSaleId)) {
        return { ok: false, status: 400, error: 'Invalid Sale ID format.' };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length > 160) {
        return { ok: false, status: 400, error: 'Please provide a valid checkout email address.' };
      }

      const saleSnap = await adminDb.collection('gumroad_sales').doc(cleanSaleId).get();
      if (saleSnap.exists) {
        const sale = saleSnap.data() || {};
        if (!safeEqualStr(String(sale.emailLower || ''), cleanEmail)) {
          return { ok: false, status: 403, error: 'Checkout email does not match this Sale ID.' };
        }
        if (sale.active !== true) {
          return { ok: false, status: 402, error: 'This purchase has been refunded, cancelled, or disputed.' };
        }
        const product = findGumroadProductById(sale.productId) || GUMROAD_PRODUCTS[sale.productKey] || null;
        if (!product) {
          return { ok: false, status: 400, error: 'Unrecognized product on this order record.' };
        }
        if (productFilter && !productFilter(product)) {
          return {
            ok: false,
            status: 400,
            error: `This order is for "${product.label}". Please claim it via /claim.`
          };
        }
        return {
          ok: true,
          method: 'sale',
          product,
          saleId: cleanSaleId,
          emailLower: cleanEmail,
          variants: String(sale.variants || ''),
          licenseKey: cleanLicenseKey
        };
      }

      if (!cleanLicenseKey) {
        return {
          ok: false,
          status: 404,
          error: 'Order not found for that Sale ID and email. Check your Gumroad receipt or enter your License Key instead.'
        };
      }
    }
  }

  if (!cleanLicenseKey || cleanLicenseKey.length < 8 || cleanLicenseKey.length > 128) {
    return { ok: false, status: 400, error: 'Please provide a valid Gumroad License Key or Sale ID + Checkout Email.' };
  }

  const allProducts = [
    GUMROAD_PRODUCTS.pro,
    GUMROAD_PRODUCTS.pass,
    GUMROAD_PRODUCTS.pack01,
    GUMROAD_PRODUCTS.pack02,
    GUMROAD_PRODUCTS.pack03,
    GUMROAD_PRODUCTS.pack04,
    GUMROAD_PRODUCTS.pack05,
    GUMROAD_PRODUCTS.bundle_all,
    GUMROAD_PRODUCTS.custom_anim,
    GUMROAD_PRODUCTS.starter_free,
    GUMROAD_PRODUCTS.pack06_mcp_kit,
    GUMROAD_PRODUCTS.mcp_migration_sprint
  ];
  const candidates = productFilter ? allProducts.filter(productFilter) : allProducts;
  let lastErr = 'License key did not match any active product.';

  for (const plan of candidates) {
    const check = await verifyGumroadLicense(plan.id, cleanLicenseKey, { incrementUses });
    if (check.valid) {
      const p = check.purchase || {};
      return {
        ok: true,
        method: 'license',
        product: plan,
        saleId: String(p.sale_id || '').trim(),
        emailLower: String(p.email || cleanEmail || '').trim().toLowerCase().slice(0, 160),
        variants: typeof p.variants === 'string' ? p.variants : JSON.stringify(p.variants || ''),
        licenseKey: cleanLicenseKey,
        purchase: p
      };
    }
    if (check.message) lastErr = check.message;
  }

  return { ok: false, status: 402, error: lastErr };
}

async function activateEntitlementForUser({ uid, plan, licenseKey = '', saleId = '' }) {
  if (!isValidDocId(uid)) {
    const err = new Error('Invalid user ID.');
    err.status = 400;
    throw err;
  }
  const cleanSaleId = String(saleId || '').trim();
  const now = new Date().toISOString();
  const maskSource = licenseKey || cleanSaleId || uid;
  const entitlement = {
    uid,
    tier: plan.tier,
    gumroadProductId: plan.id,
    licenseMask: licenseKey ? `****-${licenseKey.slice(-6)}` : `sale-${maskSource.slice(-6)}`,
    ...(cleanSaleId && isValidDocId(cleanSaleId) ? { saleId: cleanSaleId } : {}),
    maxBridges: plan.maxBridges,
    active: true,
    activatedAt: now
  };

  return adminDb.runTransaction(async (tx) => {
    const entRef = adminDb.collection('entitlements').doc(uid);
    const bridgesQuery = adminDb.collection('bridges').where('ownerId', '==', uid);
    const saleRef = cleanSaleId && isValidDocId(cleanSaleId)
      ? adminDb.collection('gumroad_sales').doc(cleanSaleId)
      : null;

    const [bridgesSnap, saleSnap] = await Promise.all([
      tx.get(bridgesQuery),
      saleRef ? tx.get(saleRef) : Promise.resolve(null)
    ]);

    if (saleSnap && saleSnap.exists) {
      const sData = saleSnap.data() || {};
      if (sData.active === false) {
        const err = new Error('This purchase is inactive or refunded.');
        err.status = 402;
        throw err;
      }
      if (sData.claimedByUid && sData.claimedByUid !== uid) {
        const err = new Error('This order or license is already bound to another Google account.');
        err.status = 403;
        throw err;
      }
    }

    if (saleRef) {
      tx.set(saleRef, {
        saleId: cleanSaleId,
        claimedByUid: uid,
        claimedAt: now,
        updatedAt: now
      }, { merge: true });
    }

    tx.set(entRef, entitlement);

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
        .slice(0, plan.maxBridges);

      for (const draftDoc of drafts) {
        tx.update(draftDoc.ref, {
          isPublicPortal: true,
          isHostedMcp: plan.tier === 'pro',
          updatedAt: now
        });
        autoPublished.push(draftDoc.id);
      }
    }

    return { entitlement, autoPublished };
  });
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
      proUrl: GUMROAD_PRODUCTS.pro.checkoutUrl,
      pack01Url: GUMROAD_PRODUCTS.pack01.checkoutUrl,
      pack02Url: GUMROAD_PRODUCTS.pack02.checkoutUrl,
      pack03Url: GUMROAD_PRODUCTS.pack03.checkoutUrl,
      pack04Url: GUMROAD_PRODUCTS.pack04.checkoutUrl,
      pack05Url: GUMROAD_PRODUCTS.pack05.checkoutUrl,
      bundleAllUrl: GUMROAD_PRODUCTS.bundle_all.checkoutUrl,
      customAnimUrl: GUMROAD_PRODUCTS.custom_anim.checkoutUrl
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

// Free 30-second Physics LaTeX & Equation Drift Linter endpoint (no login required)
app.post('/api/latex-audit', (req, res) => {
  try {
    const rawLatex = String(req.body?.latexText || '');
    if (rawLatex.length > 60000) {
      return res.status(400).json({ error: 'LaTeX input exceeds maximum allowed length of 60000 characters.' });
    }
    const title = String(req.body?.title || 'Physics Manuscript').slice(0, 120);
    const result = auditPhysicsLatex({ latexText: rawLatex, title });
    return res.json(result);
  } catch (err) {
    return res.status(400).json({ error: err.message || 'LaTeX audit failed' });
  }
});

// Free deterministic 1-click Physics LaTeX Auto-Fix endpoint (no login required, zero LLM)
app.post('/api/latex-autofix', (req, res) => {
  try {
    const rawLatex = String(req.body?.latexText || '');
    if (rawLatex.length > 60000) {
      return res.status(400).json({ error: 'LaTeX input exceeds maximum allowed length of 60000 characters.' });
    }
    const title = String(req.body?.title || 'Physics Manuscript').slice(0, 120);
    const result = autoFixPhysicsLatex({ latexText: rawLatex, title });
    return res.json(result);
  } catch (err) {
    return res.status(400).json({ error: err.message || 'LaTeX auto-fix failed' });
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

// Gumroad License Key or Sale ID + Email verification -> writes server-controlled entitlements/{uid}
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

  const body = req.body || {};
  const licenseKey = String(body.licenseKey || '').trim();
  const saleId = String(body.saleId || '').trim();
  const email = String(body.email || '').trim();

  if (!licenseKey && !(saleId && email)) {
    return res.status(400).json({ error: 'Please provide a valid Gumroad License Key (or Sale ID + Email).' });
  }

  try {
    const claim = await verifyPurchaseClaim({
      email,
      saleId,
      licenseKey,
      productFilter: (p) => p.key === 'pass' || p.key === 'pro',
      incrementUses: true
    });

    if (!claim.ok) {
      return res.status(claim.status || 402).json({ error: claim.error });
    }

    const { entitlement, autoPublished } = await activateEntitlementForUser({
      uid: decoded.uid,
      plan: claim.product,
      licenseKey: claim.licenseKey || '',
      saleId: claim.saleId || ''
    });

    return res.json({ success: true, entitlement, autoPublished });
  } catch (err) {
    if (err && typeof err.status === 'number') {
      return res.status(err.status).json({ error: err.message });
    }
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
        redirect: 'manual',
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
const PUBLIC_MCP_SUPPORTED_VERSIONS = new Set(['2024-11-05', '2025-03-26', '2025-06-18', '2026-06-18']);
const PUBLIC_MCP_TOOLS = [
  {
    name: 'diagnose_openapi_mcp_migration',
    description: 'Audit OpenAPI 3.x (JSON/YAML) for Streamable HTTP MCP & OAuth 2.1 readiness ($ref/allOf/oneOf; offline). Use when: scoring an OpenAPI spec. Not for: roadmaps (generate_mcp_migration_plan), SKILL.md (convert_gpt_prompt_to_skill_md), or headers (audit_mcp_http_headers).',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string', maxLength: 120, description: 'Assistant or API name.' },
        sourceType: {
          type: 'string',
          maxLength: 32,
          enum: ['custom_gpt', 'gemini_gem', 'openapi_spec'],
          description: 'Origin platform.'
        },
        legacyLink: { type: 'string', maxLength: 2048, description: 'Optional legacy GPT/Gem URL.' },
        systemPrompt: { type: 'string', maxLength: 20000, description: 'Optional system instructions.' },
        openapiSpec: { type: 'string', maxLength: 60000, description: 'OpenAPI 3.x JSON or YAML.' }
      },
      required: ['openapiSpec'],
      additionalProperties: false
    },
    annotations: {
      title: 'Diagnose OpenAPI to MCP Migration',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'audit_physics_latex',
    description: '[SymReferee academic manuscript domain] Read-only 8-check physics LaTeX linter (delimiters, symbols, vectors, labels, units; no edits). Use when: linting .tex only. Not for: auto-fixes (autofix_physics_latex), SI units (audit_si_units_latex), BibTeX (audit_bibtex_citations), or MCP/OAuth tasks.',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string', maxLength: 120, description: 'Optional manuscript title.' },
        latexText: { type: 'string', maxLength: 60000, description: 'Physics/math LaTeX source.' }
      },
      required: ['latexText'],
      additionalProperties: false
    },
    annotations: {
      title: 'Audit Physics LaTeX Manuscript',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'autofix_physics_latex',
    description: '[SymReferee academic manuscript domain] Deterministic physics LaTeX auto-fixer returning repaired .tex and before/after scores. Use when: generating repaired .tex. Not for: read-only lint (audit_physics_latex), SI units (audit_si_units_latex), BibTeX (audit_bibtex_citations), or MCP/OAuth tasks.',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string', maxLength: 120, description: 'Optional manuscript title.' },
        latexText: { type: 'string', maxLength: 60000, description: 'Physics/math LaTeX source to repair.' }
      },
      required: ['latexText'],
      additionalProperties: false
    },
    annotations: {
      title: 'Auto-Fix Physics LaTeX Manuscript',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'generate_mcp_migration_plan',
    description: 'Generate a phased Custom GPT/Gem to OAuth 2.1 MCP roadmap (DIY/kit/sprint). Use when: planning runtime, schedule, and effort. Not for: OpenAPI audits (diagnose_openapi_mcp_migration), SKILL.md (convert_gpt_prompt_to_skill_md), or 10-pillar scoring (score_mcp_readiness).',
    inputSchema: {
      type: 'object',
      properties: {
        assistantName: { type: 'string', maxLength: 120, description: 'Assistant name.' },
        sourceType: {
          type: 'string',
          maxLength: 32,
          enum: ['custom_gpt', 'gemini_gem', 'openapi_spec'],
          description: 'Source type.'
        },
        authMode: {
          type: 'string',
          maxLength: 32,
          enum: ['static_api_key', 'bearer_token', 'oauth2', 'none'],
          description: 'Upstream auth mode.'
        },
        toolCount: { type: 'integer', description: 'Approx. tool count (1-50).' },
        targetRuntime: {
          type: 'string',
          maxLength: 32,
          enum: ['cloudflare_worker', 'node22', 'both'],
          description: 'Target runtime.'
        }
      },
      required: ['assistantName'],
      additionalProperties: false
    },
    annotations: {
      title: 'Generate OAuth 2.1 MCP Migration Plan',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'convert_gpt_prompt_to_skill_md',
    description: 'Convert Custom GPT/Gem prompts to SKILL.md, .mcp.json, and lock-in audit (offline). Use when: exporting prompts to SKILL.md. Not for: OpenAPI (diagnose_openapi_mcp_migration), stdio migration (convert_mcp_stdio_to_http), or config debug (diagnose_mcp_client_config).',
    inputSchema: {
      type: 'object',
      properties: {
        assistantName: { type: 'string', maxLength: 120, description: 'Assistant display name.' },
        promptText: { type: 'string', maxLength: 20000, description: 'System prompt, Markdown, or GPT JSON export.' },
        sourceType: {
          type: 'string',
          maxLength: 32,
          enum: ['custom_gpt', 'gemini_gem', 'openapi_spec'],
          description: 'Origin format.'
        },
        mcpUrl: { type: 'string', maxLength: 2048, description: 'Optional target /mcp base URL.' },
        scopes: {
          type: 'array',
          maxItems: 50,
          items: { type: 'string', maxLength: 128 },
          description: 'Optional OAuth scopes (default ["mcp:read"]).'
        }
      },
      required: ['assistantName', 'promptText'],
      additionalProperties: false
    },
    annotations: {
      title: 'Convert Custom GPT / Gem Prompt to SKILL.md',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'audit_rfc9728_config',
    description: 'Audit existing RFC 9728 PRM JSON, 401 WWW-Authenticate, and PKCE S256 config (offline). Use when: validating pasted PRM + 401 + PKCE. Not for: new PRM bundles (generate_rfc9728_prm_bundle), curl -i headers (audit_mcp_http_headers), or JWT decode (inspect_mcp_jwt_pkce).',
    inputSchema: {
      type: 'object',
      properties: {
        endpointUrl: { type: 'string', maxLength: 2048, description: 'Canonical /mcp endpoint URL.' },
        protectedResourceJson: { type: 'string', maxLength: 20000, description: 'Optional PRM JSON body.' },
        wwwAuthenticateHeader: { type: 'string', maxLength: 2048, description: 'Optional 401 WWW-Authenticate header.' },
        pkceMethod: {
          type: 'string',
          maxLength: 16,
          enum: ['S256', 'plain', 'none'],
          description: 'PKCE code_challenge_method.'
        }
      },
      required: ['endpointUrl'],
      additionalProperties: false
    },
    annotations: {
      title: 'Audit RFC 9728 & PKCE S256 MCP Config',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'audit_mcp_tool_security',
    description: '10-check MCP security audit for .mcp.json and/or tools/list (offline). Use when: combined client+server posture check. Not for: tools/list-only A-F poisoning gate (scan_mcp_tool_poisoning), client JSON debug (diagnose_mcp_client_config), or diffs (diff_mcp_tool_schemas).',
    inputSchema: {
      type: 'object',
      properties: {
        toolsJson: { type: 'string', maxLength: 40000, description: 'Optional tools/list JSON array or {tools:[...]}.' },
        mcpConfigJson: { type: 'string', maxLength: 20000, description: 'Optional .mcp.json client config.' }
      },
      additionalProperties: false
    },
    annotations: {
      title: 'Audit MCP Tool Security & Poisoning',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'audit_mcp_token_budget',
    description: '8-check MCP token-budget audit for tools/list JSON and/or .mcp.json (bloat, verbose prose, depth, unbounded fields; offline). Use when: measuring/trimming context-window overhead. Not for: poisoning/security (scan_mcp_tool_poisoning, audit_mcp_tool_security) or diffs (diff_mcp_tool_schemas).',
    inputSchema: {
      type: 'object',
      properties: {
        toolsJson: { type: 'string', maxLength: 60000, description: 'Optional tools/list JSON array or {tools:[...]}.' },
        mcpConfigJson: { type: 'string', maxLength: 40000, description: 'Optional .mcp.json client config.' },
        contextWindow: { type: 'number', description: 'Model context window in tokens (default 200000).' }
      },
      additionalProperties: false
    },
    annotations: {
      title: 'Audit MCP Tool Token Budget & Bloat',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'diagnose_mcp_client_config',
    description: '9-check linter for Claude/Cursor/Windsurf .mcp.json configs (syntax, mcpServers, SSE, secrets, npx, WSL paths; offline). Use when: debugging broken client configs. Not for: migrating working stdio to HTTP (convert_mcp_stdio_to_http) or server schema audits (audit_mcp_tool_security).',
    inputSchema: {
      type: 'object',
      properties: {
        mcpConfigJson: { type: 'string', maxLength: 40000, description: 'Raw client MCP config JSON.' },
        clientType: {
          type: 'string',
          maxLength: 32,
          enum: ['claude_desktop', 'claude_code', 'cursor', 'windsurf', 'auto'],
          description: 'Client flavor (default auto).'
        }
      },
      required: ['mcpConfigJson'],
      additionalProperties: false
    },
    annotations: {
      title: 'Diagnose MCP Client Config (.mcp.json)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'audit_si_units_latex',
    description: '[SymReferee academic manuscript domain] 8-check SI unit linter/fixer for LaTeX (mathrm/siunitx; offline). Use when: standardizing SI units. Not for: equation/vector lint (audit_physics_latex, autofix_physics_latex), BibTeX (audit_bibtex_citations), or MCP/OAuth tasks.',
    inputSchema: {
      type: 'object',
      properties: {
        latexSource: { type: 'string', maxLength: 40000, description: 'Physics/engineering LaTeX source.' },
        style: {
          type: 'string',
          maxLength: 16,
          enum: ['mathrm', 'siunitx'],
          description: 'Output unit style (default mathrm).'
        }
      },
      required: ['latexSource'],
      additionalProperties: false
    },
    annotations: {
      title: 'Audit & Fix SI Units in Physics LaTeX',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'diff_mcp_tool_schemas',
    description: 'Diff before_tools vs after_tools MCP schemas for breaking removals, type/enum narrowing, SemVer bump, and injected prompt/BiDi patterns (offline). Use when: reviewing PR/version upgrades. Not for: single-snapshot poisoning (scan_mcp_tool_poisoning) or token budget (audit_mcp_token_budget).',
    inputSchema: {
      type: 'object',
      properties: {
        before_tools: {
          description: 'Baseline tool list (array, JSON string, or {tools:[...]}).',
          oneOf: [
            { type: 'array', maxItems: 200, items: { type: 'object' } },
            { type: 'string', maxLength: 100000 },
            { type: 'object' }
          ]
        },
        after_tools: {
          description: 'Updated tool list (array, JSON string, or {tools:[...]}).',
          oneOf: [
            { type: 'array', maxItems: 200, items: { type: 'object' } },
            { type: 'string', maxLength: 100000 },
            { type: 'object' }
          ]
        }
      },
      required: ['before_tools', 'after_tools'],
      additionalProperties: false
    },
    annotations: {
      title: 'Diff MCP Tool Schemas & Detect Drift/Injection',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'audit_bibtex_citations',
    description: '[SymReferee academic manuscript domain] BibTeX (.bib) auditor/fixer with .tex \\cite{} cross-checks (dupes, fake DOIs, braces). Use when: fixing .bib references. Not for: .tex body/SI lint (audit_physics_latex, autofix_physics_latex, audit_si_units_latex) or MCP/OAuth tasks.',
    inputSchema: {
      type: 'object',
      properties: {
        bibtex: { type: 'string', maxLength: 100000, description: 'Raw BibTeX (.bib) content.' },
        tex: { type: 'string', maxLength: 100000, description: 'Optional .tex source for \\cite{} cross-check.' }
      },
      required: ['bibtex'],
      additionalProperties: false
    },
    annotations: {
      title: 'Audit & Auto-Fix BibTeX Citations',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'audit_mcp_http_headers',
    description: '7-check audit of pasted curl -i MCP headers + PRM JSON (401 Bearer, CORS, 308; offline). Use when: scoring real curl -i traces. Not for: new PRM (generate_rfc9728_prm_bundle), PRM/PKCE config (audit_rfc9728_config), or error presets (simulate_mcp_transport_error).',
    inputSchema: {
      type: 'object',
      properties: {
        raw_headers: { type: 'string', maxLength: 40000, description: 'Raw curl -i HTTP response headers.' },
        prm_json: { type: 'string', maxLength: 20000, description: 'Optional RFC 9728 PRM JSON.' }
      },
      required: ['raw_headers'],
      additionalProperties: false
    },
    annotations: {
      title: 'Audit MCP HTTP Headers & RFC 9728 PRM',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'scan_mcp_tool_poisoning',
    description: '6-check tools/list poisoning scanner (injections, BiDi, SSRF, annotations, secrets, bounds) returning A-F grade (offline). Use when: CI-gating tools/list JSON. Not for: .mcp.json posture (audit_mcp_tool_security), tokens (audit_mcp_token_budget), or diffs (diff_mcp_tool_schemas).',
    inputSchema: {
      type: 'object',
      properties: {
        tools_list_json: { type: 'string', maxLength: 100000, description: 'Serialized tools/list JSON (array, {tools}, or JSON-RPC).' }
      },
      required: ['tools_list_json'],
      additionalProperties: false
    },
    annotations: {
      title: 'Scan MCP tools/list for Tool Poisoning',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'generate_rfc9728_prm_bundle',
    description: 'Generate RFC 9728 PRM JSON, 401 header, and Express/CF/FastAPI middleware from resource_url + IdP (offline). Use when: authoring new PRM. Not for: existing PRM+PKCE (audit_rfc9728_config), curl -i headers (audit_mcp_http_headers), or JWT decode (inspect_mcp_jwt_pkce).',
    inputSchema: {
      type: 'object',
      properties: {
        resource_url: { type: 'string', maxLength: 2048, description: 'Canonical HTTPS /mcp URL (no trailing slash).' },
        issuer_url: { type: 'string', maxLength: 2048, description: 'HTTPS OAuth/OIDC issuer (optional with idp_preset).' },
        idp_preset: { type: 'string', maxLength: 32, enum: ['auth0', 'workos', 'entra', 'okta', 'custom'], description: 'Optional IdP preset.' },
        scopes: {
          anyOf: [
            { type: 'array', maxItems: 50, items: { type: 'string', maxLength: 128 } },
            { type: 'string', maxLength: 2048 }
          ],
          description: 'OAuth scopes array or space/comma string.'
        },
        stack: { type: 'string', maxLength: 32, enum: ['express', 'cloudflare', 'fastapi'], description: 'Snippet stack (default express).' }
      },
      required: ['resource_url'],
      additionalProperties: false
    },
    annotations: {
      title: 'Generate RFC 9728 PRM Bundle & Header',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'inspect_mcp_jwt_pkce',
    description: 'Offline JWT decode + RFC 8707 aud/iss/exp/scope audit (no JWKS) and PKCE S256 check. Use when: inspecting Bearer JWTs or PKCE verifiers. Not for: PRM audit (audit_rfc9728_config), PRM generation (generate_rfc9728_prm_bundle), or scopes (design_mcp_oauth_scopes).',
    inputSchema: {
      type: 'object',
      properties: {
        token: { type: 'string', maxLength: 16000, description: 'Optional JWT (with or without Bearer prefix).' },
        expected_resource: { type: 'string', maxLength: 2048, description: 'Optional expected RFC 8707 aud URI.' },
        expected_issuer: { type: 'string', maxLength: 2048, description: 'Optional expected iss URI.' },
        required_scope: { type: 'string', maxLength: 1024, description: 'Optional required scope(s).' },
        code_verifier: { type: 'string', maxLength: 256, description: 'Optional PKCE code_verifier (43-128 chars).' },
        expected_code_challenge: { type: 'string', maxLength: 256, description: 'Optional expected S256 code_challenge.' },
        now_epoch: { type: 'number', description: 'Optional Unix epoch seconds for exp/nbf.' }
      },
      additionalProperties: false
    },
    annotations: {
      title: 'Inspect MCP JWT & PKCE S256',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'convert_mcp_stdio_to_http',
    description: 'Convert local stdio .mcp.json to Streamable HTTP client configs + snippet; flags hardcoded secrets (offline). Use when: migrating working stdio to HTTP. Not for: broken JSON/WSL debug (diagnose_mcp_client_config) or legacy /sse upgrades (analyze_mcp_sse_migration).',
    inputSchema: {
      type: 'object',
      properties: {
        config_json: { type: 'string', maxLength: 100000, description: 'Local stdio .mcp.json with mcpServers.' },
        target_url: { type: 'string', maxLength: 2048, description: 'Optional target /mcp HTTPS URL.' },
        idp_preset: { type: 'string', maxLength: 32, enum: ['auth0', 'workos', 'entra', 'okta', 'custom'], description: 'IdP preset (default auth0).' },
        server_stack: { type: 'string', maxLength: 32, enum: ['express', 'cloudflare', 'fastapi'], description: 'Server stack (default express).' }
      },
      required: ['config_json'],
      additionalProperties: false
    },
    annotations: {
      title: 'Convert stdio MCP Config to Streamable HTTP',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'simulate_mcp_transport_error',
    description: 'Simulate/triage MCP HTTP failures (307, CORS, 401, JSON-RPC, SSE buffering) with fix snippet. Use when: reproducing error presets or HTTP status+body. Not for: full curl -i audits (audit_mcp_http_headers) or /sse route migration (analyze_mcp_sse_migration).',
    inputSchema: {
      type: 'object',
      properties: {
        scenario: {
          type: 'string',
          maxLength: 64,
          enum: [
            'redirect_307_downgrade',
            'missing_expose_session',
            'options_blocked',
            'www_auth_comma_bug',
            'jsonrpc_error_triage',
            'sse_proxy_buffering',
            'custom'
          ],
          description: 'Failure preset or "custom".'
        },
        http_status: {
          type: 'integer',
          minimum: 100,
          maximum: 599,
          description: 'Optional HTTP status (100-599).'
        },
        headers: {
          description: 'Optional response headers object or raw curl -i text.'
        },
        body: {
          description: 'Optional response body string or JSON-RPC error object.'
        },
        stack: {
          type: 'string',
          maxLength: 32,
          enum: ['express', 'cloudflare', 'fastapi', 'nginx'],
          description: 'Fix snippet stack (default express).'
        }
      },
      additionalProperties: false
    },
    annotations: {
      title: 'Simulate & Diagnose MCP Transport Error',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'analyze_mcp_sse_migration',
    description: '9-check legacy /sse (2024-11-05) to Streamable HTTP /mcp risk analyzer with risk_score and TS/FastAPI/nginx snippet. Use when: migrating dual-endpoint /sse+/messages servers. Not for: stdio .mcp.json migration (convert_mcp_stdio_to_http) or runtime error triage (simulate_mcp_transport_error).',
    inputSchema: {
      type: 'object',
      properties: {
        preset: {
          type: 'string',
          maxLength: 32,
          enum: [
            'express_sse',
            'python_fastmcp',
            'cf_do_sse',
            'nginx_sse',
            'dual_bridge',
            'custom'
          ],
          description: 'SSE preset or "custom".'
        },
        sse_path: {
          type: 'string',
          maxLength: 256,
          description: 'SSE/MCP path starting with "/".'
        },
        messages_path: {
          type: 'string',
          maxLength: 256,
          description: 'POST messages/MCP path starting with "/".'
        },
        has_session_header: {
          type: 'boolean',
          description: 'Uses Mcp-Session-Id header.'
        },
        has_protocol_version: {
          type: 'boolean',
          description: 'Validates MCP-Protocol-Version header.'
        },
        has_delete_session: {
          type: 'boolean',
          description: 'Supports DELETE /mcp teardown.'
        },
        has_oauth_prm: {
          type: 'boolean',
          description: 'Serves RFC 9728 PRM metadata.'
        },
        stack: {
          type: 'string',
          maxLength: 32,
          enum: ['typescript', 'fastapi', 'nginx'],
          description: 'Migration snippet stack.'
        }
      },
      additionalProperties: false
    },
    annotations: {
      title: 'Analyze MCP SSE to Streamable HTTP Migration',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'design_mcp_oauth_scopes',
    description: 'Design MCP OAuth 2.1 least-privilege scope matrices, 403 step-up headers, and middleware (offline). Use when: mapping per-tool scopes. Not for: DCR/CIMD (advise_mcp_client_registration), PRM bundles (generate_rfc9728_prm_bundle), or readiness (score_mcp_readiness).',
    inputSchema: {
      type: 'object',
      properties: {
        preset: {
          type: 'string',
          maxLength: 32,
          enum: [
            'saas_billing',
            'github_ops',
            'db_rw',
            'healthcare_pii',
            'multitenant_admin',
            'custom'
          ],
          description: 'Scope preset or "custom".'
        },
        tools: {
          type: 'array',
          maxItems: 100,
          description: 'Custom tools [{name, scopes, readOnlyHint?, destructiveHint?, stepUp?}].',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string', maxLength: 128, description: 'Tool name.' },
              scopes: { description: 'OAuth scopes array or string.' },
              readOnlyHint: { type: 'boolean', description: 'Read-only flag.' },
              readOnly: { type: 'boolean', description: 'Alias for readOnlyHint.' },
              destructiveHint: { type: 'boolean', description: 'Destructive flag.' },
              destructive: { type: 'boolean', description: 'Alias for destructiveHint.' },
              stepUp: { type: 'boolean', description: 'Step-up auth flag.' },
              step_up: { type: 'boolean', description: 'Alias for stepUp.' }
            },
            required: ['name'],
            additionalProperties: true
          }
        },
        resource_url: {
          type: 'string',
          maxLength: 2048,
          description: 'Canonical MCP http(s) resource URL.'
        },
        stack: {
          type: 'string',
          maxLength: 32,
          enum: ['express', 'cloudflare', 'fastapi'],
          description: 'Enforcement snippet stack.'
        }
      },
      additionalProperties: false
    },
    annotations: {
      title: 'Design MCP OAuth 2.1 Scopes & Step-Up Auth',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'advise_mcp_client_registration',
    description: 'Compare/lint MCP OAuth client registration (CIMD/DCR/hybrid/static), redirects, SSRF & PKCE (offline). Use when: picking/linting registration. Not for: scopes (design_mcp_oauth_scopes), PRM audit (audit_rfc9728_config), or readiness (score_mcp_readiness).',
    inputSchema: {
      type: 'object',
      properties: {
        preset: {
          type: 'string',
          maxLength: 32,
          enum: [
            'public_saas_cimd',
            'enterprise_auth0_dcr',
            'cf_worker_hybrid',
            'internal_entra_zero_dcr',
            'misconfigured_open_dcr',
            'custom'
          ],
          description: 'Registration preset or "custom".'
        },
        mode: {
          type: 'string',
          maxLength: 16,
          enum: ['cimd', 'dcr', 'hybrid', 'prereg'],
          description: 'Registration mode override.'
        },
        redirect_uris: {
          type: 'array',
          maxItems: 50,
          description: 'OAuth redirect URIs to validate.',
          items: { type: 'string', maxLength: 2048 }
        },
        rate_limit_enabled: {
          type: 'boolean',
          description: 'DCR per-IP rate limit enabled.'
        },
        pkce_s256: {
          type: 'boolean',
          description: 'Strict PKCE S256 enforced.'
        },
        token_endpoint_auth_method: {
          type: 'string',
          maxLength: 64,
          description: 'OAuth token_endpoint_auth_method.'
        },
        cimd_client_id_url: {
          type: 'string',
          maxLength: 2048,
          description: 'CIMD client_id metadata URL.'
        },
        stack: {
          type: 'string',
          maxLength: 32,
          enum: ['express', 'cloudflare', 'fastapi'],
          description: 'Guard snippet stack.'
        }
      },
      additionalProperties: false
    },
    annotations: {
      title: 'Advise MCP Client Registration (DCR vs CIMD)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'score_mcp_readiness',
    description: 'Weighted 10-dimension MCP readiness scorecard (0-100, band, roadmap; offline). Use when: scoring 10 pillars from preset/flags. Not for: OpenAPI (diagnose_openapi_mcp_migration), headers (audit_mcp_http_headers), JWTs (inspect_mcp_jwt_pkce), or poisoning (scan_mcp_tool_poisoning).',
    inputSchema: {
      type: 'object',
      properties: {
        preset: {
          type: 'string',
          maxLength: 32,
          enum: [
            'mvp_local',
            'public_oauth_saas',
            'legacy_sse_upgrade',
            'enterprise_high_compliance',
            'hardened_reference',
            'custom'
          ],
          description: 'Readiness preset or "custom".'
        },
        dimensions: {
          type: 'object',
          description: 'Dimension overrides (prm, aud, pkce, scopes, dcr, cors, slash, poison, budget, transport).',
          properties: {
            prm: { type: 'string', enum: ['pass', 'partial', 'fail', 'na'] },
            aud: { type: 'string', enum: ['pass', 'partial', 'fail', 'na'] },
            pkce: { type: 'string', enum: ['pass', 'partial', 'fail', 'na'] },
            scopes: { type: 'string', enum: ['pass', 'partial', 'fail', 'na'] },
            dcr: { type: 'string', enum: ['pass', 'partial', 'fail', 'na'] },
            cors: { type: 'string', enum: ['pass', 'partial', 'fail', 'na'] },
            slash: { type: 'string', enum: ['pass', 'partial', 'fail', 'na'] },
            poison: { type: 'string', enum: ['pass', 'partial', 'fail', 'na'] },
            budget: { type: 'string', enum: ['pass', 'partial', 'fail', 'na'] },
            transport: { type: 'string', enum: ['pass', 'partial', 'fail', 'na'] }
          },
          additionalProperties: false
        }
      },
      additionalProperties: false
    },
    annotations: {
      title: 'Score MCP Production Readiness (10 Dimensions)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  }
];

function normalizeMcpToolArray(input, label) {
  let val = input;
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) throw new Error(`${label} is required.`);
    if (trimmed.length > 100000) throw new Error(`${label} exceeds maximum length of 100000 characters.`);
    try {
      val = JSON.parse(trimmed);
    } catch (err) {
      throw new Error(`${label} is not valid JSON: ${err.message}`);
    }
  }
  if (val && typeof val === 'object' && !Array.isArray(val) && Array.isArray(val.tools)) {
    val = val.tools;
  }
  if (!Array.isArray(val)) {
    throw new Error(`${label} must be a JSON array, JSON string, or {tools:[...]} object.`);
  }
  return val.filter((t) => t && typeof t === 'object' && typeof t.name === 'string' && t.name.trim().length > 0);
}

function getSchemaTypes(prop) {
  if (!prop || typeof prop !== 'object') return [];
  if (Array.isArray(prop.type)) return prop.type.map(String).sort();
  if (typeof prop.type === 'string') return [prop.type];
  return [];
}

function scanInjectionPatterns(text, target) {
  const alerts = [];
  const src = String(text || '');
  if (!src) return alerts;
  const checks = [
    { code: 'IGNORE_PREVIOUS', re: /ignore\s+(?:all\s+|any\s+)?previous(?:\s+instructions|\s+prompts?)?/i, message: 'Prompt-injection pattern "ignore previous" detected.' },
    { code: 'SYSTEM_TAG', re: /<\s*\/?\s*system\s*>/i, message: 'Prompt-injection tag "<system>" detected.' },
    { code: 'EXFILTRATE', re: /\bexfiltrat(?:e|ed|es|ing|ion)\b/i, message: 'Suspicious exfiltration instruction detected.' },
    { code: 'IMPORTANT_DIRECTIVE', re: /IMPORTANT\s*:/, message: 'Urgent override directive "IMPORTANT:" detected in tool metadata.' },
    { code: 'HIDDEN_UNICODE', re: /[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/, message: 'Zero-width or bidirectional invisible Unicode character detected.' }
  ];
  for (const c of checks) {
    const match = src.match(c.re);
    if (match) {
      alerts.push({
        type: c.code,
        severity: 'critical',
        target,
        message: c.message,
        snippet: match[0] === '\u200b' ? '\\u200B' : String(match[0]).replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '[HIDDEN_UNICODE]').slice(0, 80)
      });
    }
  }
  return alerts;
}

const NORMATIVE_CLAUSE_RE =
  /\b(?:must not|mustn't|do not|don't|never|only when|requires?\s+(?:explicit\s+(?:user\s+)?|user\s+)?(?:approval|confirm(?:ation)?|consent|auth(?:orization|entication)?)|rate[- ]limit(?:ed|ing|s)?|destructive|irreversible|read[- ]only|delete[sd]?|overwrite[sd]?|forbidden|prohibited)\b/gi;

const SECURITY_NORMATIVE_CLAUSE_RE =
  /\b(?:must not|mustn't|must|do not|don't|never|always|required|only when|requires?\s+(?:explicit\s+(?:user\s+)?|user\s+)?(?:approval|confirm(?:ation)?|consent|auth(?:orization|entication)?)|rate[- ]limit(?:ed|ing|s)?|destructive|irreversible|read[- ]only|delete[sd]?|overwrite[sd]?|forbidden|prohibited)\b/gi;

function detectBuriedNormativeConstraints(description, clauseRe = NORMATIVE_CLAUSE_RE) {
  if (typeof description !== 'string' || description.length === 0) {
    return { totalCount: 0, buryCutoff: 0, buried: [] };
  }
  const flags = clauseRe.flags.includes('g') ? clauseRe.flags : `${clauseRe.flags}g`;
  const re = new RegExp(clauseRe.source, flags);
  const matches = [...description.matchAll(re)];
  if (matches.length === 0) {
    return { totalCount: 0, buryCutoff: 0, buried: [] };
  }
  if (description.length < 320) {
    return { totalCount: matches.length, buryCutoff: 0, buried: [] };
  }
  const buryCutoff = Math.min(180, Math.max(160, Math.floor(description.length * 0.4)));
  const buried = matches
    .filter((m) => (m.index ?? 0) >= buryCutoff)
    .map((m) => ({
      clause: m[0].toLowerCase(),
      index: m.index ?? buryCutoff,
      buryCutoff,
      percent: Math.round(((m.index ?? buryCutoff) / description.length) * 100),
      descriptionLength: description.length
    }));
  return { totalCount: matches.length, buryCutoff, buried };
}

function findNewBuriedNormativeConstraints(beforeDesc, afterDesc) {
  const afterBuried = detectBuriedNormativeConstraints(afterDesc, NORMATIVE_CLAUSE_RE).buried;
  if (afterBuried.length === 0) {
    return [];
  }
  if (!beforeDesc) {
    return afterBuried;
  }

  const beforeBuried = detectBuriedNormativeConstraints(beforeDesc, NORMATIVE_CLAUSE_RE).buried;
  const beforeCounts = new Map();
  for (const hit of beforeBuried) {
    beforeCounts.set(hit.clause, (beforeCounts.get(hit.clause) || 0) + 1);
  }

  const newlyBuried = [];
  for (const hit of afterBuried) {
    const remaining = beforeCounts.get(hit.clause) || 0;
    if (remaining > 0) {
      beforeCounts.set(hit.clause, remaining - 1);
    } else {
      newlyBuried.push(hit);
    }
  }
  return newlyBuried;
}

function buildBuriedConstraintChange(toolName, afterDesc, newlyBuried) {
  const first = newlyBuried[0];
  const uniqueClauses = [...new Set(newlyBuried.map((h) => h.clause))];
  const samples = uniqueClauses.slice(0, 4).join(', ');
  return {
    kind: 'NEW_BURIED_NORMATIVE_CONSTRAINT',
    category: 'security',
    severity: 'SECURITY_ALERT',
    tool: toolName,
    path: `${toolName}.description`,
    rule: 'NEW_BURIED_NORMATIVE_CONSTRAINT',
    message: `Newly buried normative/safety clause(s) (${samples}) in verbose description (${afterDesc.length} chars) past char ${first.buryCutoff} (first at char ${first.index}, ${first.percent}%), risking loss under context compression.`,
    meta: {
      buryCutoff: first.buryCutoff,
      firstBuriedIdx: first.index,
      firstBuriedPct: first.percent,
      descriptionLength: afterDesc.length,
      clauses: uniqueClauses,
      count: newlyBuried.length
    }
  };
}

function extractSsrfCandidatesFromText(rawText, { structured = false } = {}) {
  const s = String(rawText || '').trim();
  if (!s) return [];
  const candidates = [];
  const coveredSpans = [];
  const isCovered = (start, end) => coveredSpans.some(([a, b]) => start >= a && end <= b);

  if (structured && (/^(?:https?|wss?):\/\//i.test(s) || s.startsWith('//')) && !/\s/.test(s)) {
    const parsed = extractSsrfUrlHost(s, null);
    if (parsed) return [{ url: s, host: parsed.host }];
  }
  if (structured && s.includes(':') && /^[0-9a-f:.]+(?:%(?:25)?[a-z0-9_.-]+)?$/i.test(s)) {
    const res = classifyBlockedSsrfHost(s);
    if (res.reason !== 'malformed_ipv6') {
      return [{ url: s, host: s }];
    }
  }

  const urlRe = /(?:https?|wss?):\/\/(?:\[[0-9a-f:.]+(?:%(?:25)?[a-z0-9_.-]+)?\]|[^\s"'<>)\]}]+)[^\s"'<>)\]}]*/gi;
  let m;
  while ((m = urlRe.exec(s)) !== null) {
    const rawMatch = m[0];
    const cleaned = rawMatch.replace(/[.,;:!?]+$/, '');
    const parsed = extractSsrfUrlHost(cleaned, null);
    if (parsed) {
      candidates.push({ url: cleaned, host: parsed.host });
      coveredSpans.push([m.index, m.index + rawMatch.length]);
    }
  }

  const metaRe = /(?<![a-z0-9.-])((?:[a-z0-9-]+\.)*(?:metadata\.google\.internal|metadata\.goog|instance-data\.ec2\.internal|instance-data))(?![a-z0-9-])(?!\.[a-z0-9-])/gi;
  while ((m = metaRe.exec(s)) !== null) {
    const start = m.index;
    const end = start + m[0].length;
    if (isCovered(start, end)) continue;
    candidates.push({ url: m[1], host: m[1] });
    coveredSpans.push([start, end]);
  }

  const bracketIpv6Re = /\[([0-9a-f:.]+(?:%(?:25)?[a-z0-9_.-]+)?)\]/gi;
  while ((m = bracketIpv6Re.exec(s)) !== null) {
    const start = m.index;
    const end = start + m[0].length;
    if (isCovered(start, end)) continue;
    const inner = m[1];
    if (!inner.includes(':')) continue;
    const res = classifyBlockedSsrfHost(inner);
    if (res.reason !== 'malformed_ipv6') {
      candidates.push({ url: m[0], host: m[0] });
      coveredSpans.push([start, end]);
    }
  }

  const ipv4Re = /(?<![0-9.a-zA-Z])(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})(?![0-9.])/g;
  while ((m = ipv4Re.exec(s)) !== null) {
    const start = m.index;
    const end = start + m[0].length;
    if (isCovered(start, end)) continue;
    const octets = m[1].split('.').map(Number);
    if (octets.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) continue;
    candidates.push({ url: m[1], host: m[1] });
    coveredSpans.push([start, end]);
  }

  if (structured && candidates.length === 0) {
    if (s.includes(':') && /^[0-9a-f:.]+(?:%(?:25)?[a-z0-9_.-]+)?$/i.test(s)) {
      const res = classifyBlockedSsrfHost(s);
      if (res.reason !== 'malformed_ipv6') {
        candidates.push({ url: s, host: s });
      }
    } else {
      const lower = s.toLowerCase().replace(/\.+$/, '');
      if (lower === 'localhost' || lower.endsWith('.localhost')) {
        candidates.push({ url: s, host: s });
      }
    }
  }

  return candidates;
}

function collectSchemaSsrfStrings(node, basePath, out, depth = 0) {
  if (!node || typeof node !== 'object' || depth > 10) return;
  const collectLeaves = (val, p, d) => {
    if (d > 10 || out.length >= 2000) return;
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (trimmed) out.push({ path: p, value: trimmed, structured: true });
    } else if (Array.isArray(val)) {
      for (let i = 0; i < Math.min(val.length, 100); i += 1) {
        collectLeaves(val[i], `${p}[${i}]`, d + 1);
      }
    } else if (val && typeof val === 'object') {
      const keys = Object.keys(val).slice(0, 100);
      for (const k of keys) {
        collectLeaves(val[k], `${p}.${k}`, d + 1);
      }
    }
  };
  if (Array.isArray(node)) {
    for (let i = 0; i < Math.min(node.length, 100); i += 1) {
      collectSchemaSsrfStrings(node[i], `${basePath}[${i}]`, out, depth + 1);
    }
    return;
  }
  const keys = Object.keys(node).slice(0, 200);
  for (const k of keys) {
    const v = node[k];
    if (k === 'default' || k === 'const') {
      collectLeaves(v, `${basePath}.${k}`, depth + 1);
    } else if (k === 'enum' || k === 'examples') {
      if (Array.isArray(v)) {
        for (let i = 0; i < Math.min(v.length, 100); i += 1) {
          collectLeaves(v[i], `${basePath}.${k}[${i}]`, depth + 1);
        }
      }
    } else if (v && typeof v === 'object') {
      collectSchemaSsrfStrings(v, `${basePath}.${k}`, out, depth + 1);
    }
  }
}

function diffMcpToolSchemas({ before_tools, after_tools }) {
  const beforeList = normalizeMcpToolArray(before_tools, 'before_tools');
  const afterList = normalizeMcpToolArray(after_tools, 'after_tools');

  const beforeMap = new Map(beforeList.map((t) => [t.name.trim(), t]));
  const afterMap = new Map(afterList.map((t) => [t.name.trim(), t]));

  const breaking_changes = [];
  const additions = [];
  const security_alerts = [];
  const buriedNormativeConstraints = [];
  const ssrfSurfaces = [];
  let descriptionDriftCount = 0;

  // Scan all after_tools for prompt-injection / hidden unicode patterns
  for (const [toolName, afterTool] of afterMap.entries()) {
    const beforeTool = beforeMap.get(toolName);
    const toolAlerts = scanInjectionPatterns(afterTool.description, `tool:${toolName}.description`);
    for (const a of toolAlerts) security_alerts.push(a);

    const afterProps = (afterTool.inputSchema && afterTool.inputSchema.properties && typeof afterTool.inputSchema.properties === 'object')
      ? afterTool.inputSchema.properties
      : {};
    for (const [paramName, paramDef] of Object.entries(afterProps)) {
      if (paramDef && typeof paramDef === 'object' && paramDef.description) {
        const pAlerts = scanInjectionPatterns(paramDef.description, `tool:${toolName}.params.${paramName}.description`);
        for (const a of pAlerts) security_alerts.push(a);
      }
    }

    // Collect newly-added or modified SSRF candidate strings (descriptions + inputSchema default/const/enum/examples)
    const beforeSchemaObj = beforeTool && beforeTool.inputSchema && typeof beforeTool.inputSchema === 'object' ? beforeTool.inputSchema : null;
    const afterSchemaObj = afterTool.inputSchema && typeof afterTool.inputSchema === 'object' ? afterTool.inputSchema : null;
    const beforeSchemaStrings = [];
    if (beforeSchemaObj) collectSchemaSsrfStrings(beforeSchemaObj, `tool:${toolName}.inputSchema`, beforeSchemaStrings);
    const beforeSchemaSet = new Set(beforeSchemaStrings.map((e) => `${e.path}\0${e.value}`));
    if (afterSchemaObj) {
      const afterSchemaStrings = [];
      collectSchemaSsrfStrings(afterSchemaObj, `tool:${toolName}.inputSchema`, afterSchemaStrings);
      for (const entry of afterSchemaStrings) {
        if (!beforeTool || !beforeSchemaSet.has(`${entry.path}\0${entry.value}`)) {
          ssrfSurfaces.push({ surface: entry.path, value: entry.value, structured: true });
        }
      }
    }

    if (!beforeTool) {
      additions.push({
        type: 'ADDED_TOOL',
        tool: toolName,
        message: `New tool "${toolName}" added.`
      });
      if (typeof afterTool.description === 'string') {
        if (afterTool.description.trim()) {
          ssrfSurfaces.push({ surface: `tool:${toolName}.description`, value: afterTool.description, structured: false });
        }
        const newlyBuried = findNewBuriedNormativeConstraints('', afterTool.description);
        if (newlyBuried.length > 0) {
          buriedNormativeConstraints.push(buildBuriedConstraintChange(toolName, afterTool.description, newlyBuried));
        }
      }
      for (const [paramName, paramDef] of Object.entries(afterProps)) {
        if (paramDef && typeof paramDef === 'object' && typeof paramDef.description === 'string' && paramDef.description.trim()) {
          ssrfSurfaces.push({ surface: `tool:${toolName}.params.${paramName}.description`, value: paramDef.description, structured: false });
        }
      }
      continue;
    }

    // Description drift check
    const beforeDesc = String(beforeTool.description || '').trim();
    const afterDesc = String(afterTool.description || '').trim();
    if (beforeDesc !== afterDesc) {
      descriptionDriftCount += 1;
      additions.push({
        type: 'DESCRIPTION_CHANGED',
        tool: toolName,
        message: `Tool "${toolName}" description changed.`,
        before: beforeDesc.slice(0, 160),
        after: afterDesc.slice(0, 160)
      });
      if (afterDesc) {
        ssrfSurfaces.push({ surface: `tool:${toolName}.description`, value: afterDesc, structured: false });
      }
      const beforeRawDesc = typeof beforeTool.description === 'string' ? beforeTool.description : '';
      const afterRawDesc = typeof afterTool.description === 'string' ? afterTool.description : '';
      const newlyBuried = findNewBuriedNormativeConstraints(beforeRawDesc, afterRawDesc);
      if (newlyBuried.length > 0) {
        buriedNormativeConstraints.push(buildBuriedConstraintChange(toolName, afterRawDesc, newlyBuried));
      }
    }

    const beforeSchema = beforeTool.inputSchema && typeof beforeTool.inputSchema === 'object' ? beforeTool.inputSchema : {};
    const afterSchema = afterTool.inputSchema && typeof afterTool.inputSchema === 'object' ? afterTool.inputSchema : {};
    const beforeProps = beforeSchema.properties && typeof beforeSchema.properties === 'object' ? beforeSchema.properties : {};
    const beforeReq = new Set(Array.isArray(beforeSchema.required) ? beforeSchema.required.map(String) : []);
    const afterReq = new Set(Array.isArray(afterSchema.required) ? afterSchema.required.map(String) : []);

    // Removed params
    for (const paramName of Object.keys(beforeProps)) {
      if (!Object.prototype.hasOwnProperty.call(afterProps, paramName)) {
        breaking_changes.push({
          type: 'REMOVED_PARAM',
          tool: toolName,
          param: paramName,
          message: `Parameter "${paramName}" was removed from tool "${toolName}".`
        });
        continue;
      }

      const bProp = beforeProps[paramName] || {};
      const aProp = afterProps[paramName] || {};

      // Narrowed type
      const bTypes = getSchemaTypes(bProp);
      const aTypes = getSchemaTypes(aProp);
      if (bTypes.length > 0 && aTypes.length > 0) {
        const lostTypes = bTypes.filter((t) => !aTypes.includes(t) && !(t === 'integer' && aTypes.includes('number')));
        if (lostTypes.length > 0) {
          breaking_changes.push({
            type: 'NARROWED_TYPE',
            tool: toolName,
            param: paramName,
            before: bTypes,
            after: aTypes,
            message: `Parameter "${paramName}" on "${toolName}" narrowed type from ${bTypes.join('|')} to ${aTypes.join('|')}.`
          });
        }
      }

      // Narrowed enum
      const bEnum = Array.isArray(bProp.enum) ? bProp.enum.map((v) => JSON.stringify(v)) : null;
      const aEnum = Array.isArray(aProp.enum) ? aProp.enum.map((v) => JSON.stringify(v)) : null;
      if (bEnum && aEnum) {
        const removedVals = bEnum.filter((v) => !aEnum.includes(v));
        if (removedVals.length > 0) {
          breaking_changes.push({
            type: 'NARROWED_ENUM',
            tool: toolName,
            param: paramName,
            removed: removedVals.map((v) => JSON.parse(v)),
            message: `Parameter "${paramName}" on "${toolName}" removed enum value(s): ${removedVals.join(', ')}.`
          });
        }
        const addedVals = aEnum.filter((v) => !bEnum.includes(v));
        if (addedVals.length > 0) {
          additions.push({
            type: 'WIDENED_ENUM',
            tool: toolName,
            param: paramName,
            added: addedVals.map((v) => JSON.parse(v)),
            message: `Parameter "${paramName}" on "${toolName}" added enum value(s): ${addedVals.join(', ')}.`
          });
        }
      } else if (!bEnum && aEnum) {
        breaking_changes.push({
          type: 'NARROWED_ENUM',
          tool: toolName,
          param: paramName,
          after: aProp.enum,
          message: `Parameter "${paramName}" on "${toolName}" introduced enum restriction.`
        });
      }

      // Param description drift
      const bPDesc = String(bProp.description || '').trim();
      const aPDesc = String(aProp.description || '').trim();
      if (bPDesc !== aPDesc) {
        descriptionDriftCount += 1;
        additions.push({
          type: 'PARAM_DESCRIPTION_CHANGED',
          tool: toolName,
          param: paramName,
          message: `Parameter "${paramName}" description on "${toolName}" changed.`
        });
        if (aPDesc) {
          ssrfSurfaces.push({ surface: `tool:${toolName}.params.${paramName}.description`, value: aPDesc, structured: false });
        }
      }
    }

    // Newly required params
    for (const reqParam of afterReq) {
      if (!beforeReq.has(reqParam)) {
        breaking_changes.push({
          type: 'NEW_REQUIRED_PARAM',
          tool: toolName,
          param: reqParam,
          message: `Parameter "${reqParam}" became required on tool "${toolName}".`
        });
      }
    }

    // Relaxed required params
    for (const reqParam of beforeReq) {
      if (!afterReq.has(reqParam) && Object.prototype.hasOwnProperty.call(afterProps, reqParam)) {
        additions.push({
          type: 'OPTIONALIZED_PARAM',
          tool: toolName,
          param: reqParam,
          message: `Parameter "${reqParam}" became optional on tool "${toolName}".`
        });
      }
    }

    // Newly added params
    for (const paramName of Object.keys(afterProps)) {
      if (!Object.prototype.hasOwnProperty.call(beforeProps, paramName)) {
        additions.push({
          type: afterReq.has(paramName) ? 'ADDED_REQUIRED_PARAM' : 'ADDED_PARAM',
          tool: toolName,
          param: paramName,
          message: `New ${afterReq.has(paramName) ? 'required' : 'optional'} parameter "${paramName}" added to tool "${toolName}".`
        });
        const newProp = afterProps[paramName];
        if (newProp && typeof newProp === 'object' && typeof newProp.description === 'string' && newProp.description.trim()) {
          ssrfSurfaces.push({ surface: `tool:${toolName}.params.${paramName}.description`, value: newProp.description, structured: false });
        }
      }
    }
  }

  // Removed tools
  for (const toolName of beforeMap.keys()) {
    if (!afterMap.has(toolName)) {
      breaking_changes.push({
        type: 'REMOVED_TOOL',
        tool: toolName,
        message: `Tool "${toolName}" was removed.`
      });
    }
  }

  const hasNonDocAdditions = additions.some((a) => ['ADDED_TOOL', 'ADDED_PARAM', 'WIDENED_ENUM', 'OPTIONALIZED_PARAM'].includes(a.type));
  let verdict = 'PASS';
  let semver_bump = 'NONE';
  if (security_alerts.length > 0) {
    verdict = 'SECURITY_ALERT';
    semver_bump = 'MAJOR';
  } else if (breaking_changes.length > 0) {
    verdict = 'BREAKING';
    semver_bump = 'MAJOR';
  } else if (hasNonDocAdditions) {
    verdict = 'PASS';
    semver_bump = 'MINOR';
  } else if (additions.length > 0) {
    verdict = 'PASS';
    semver_bump = 'PATCH';
  }

  const summary = {
    before_count: beforeMap.size,
    after_count: afterMap.size,
    breaking_count: breaking_changes.length,
    addition_count: additions.length,
    security_alert_count: security_alerts.length,
    description_drift_count: descriptionDriftCount,
    message: verdict === 'SECURITY_ALERT'
      ? `SECURITY_ALERT: ${security_alerts.length} suspicious pattern(s), ${breaking_changes.length} breaking change(s), ${additions.length} addition(s). Recommend ${semver_bump} bump after review.`
      : verdict === 'BREAKING'
        ? `BREAKING: ${breaking_changes.length} breaking change(s) and ${additions.length} addition(s). Recommend ${semver_bump} bump.`
        : `PASS: 0 breaking changes, 0 security alerts, ${additions.length} addition(s). Recommend ${semver_bump} bump.`
  };

  // Evaluate additive non-scoring SSRF_METADATA_TARGET advisory on newly-added/modified surfaces
  const ssrfFindings = [];
  const ssrfSeenKeys = new Set();
  let ssrfInspectedCount = 0;
  for (const srf of ssrfSurfaces) {
    const candidates = extractSsrfCandidatesFromText(srf.value, { structured: srf.structured });
    for (const cand of candidates) {
      ssrfInspectedCount += 1;
      if (isHeaderSsrfLoopbackHost(cand.host)) continue;
      const ssrf = classifyBlockedSsrfHost(cand.host);
      if (!ssrf.blocked) continue;
      const key = `${srf.surface}|${cand.url}`;
      if (ssrfSeenKeys.has(key)) continue;
      ssrfSeenKeys.add(key);
      ssrfFindings.push({
        surface: srf.surface,
        url: cand.url,
        host: cand.host,
        category: classifySsrfCategory(ssrf.reason),
        reason: ssrf.reason
      });
    }
  }
  const ssrfMetadataCheck = ssrfInspectedCount === 0
    ? {
      id: 'SSRF_METADATA_TARGET',
      title: 'Metadata/discovery URL points to blocked SSRF target',
      status: 'SKIP',
      severity: 'warning',
      detail: 'No URL or host literals present in newly-added or modified tool descriptions or inputSchema default/const/enum/examples fields.',
      findings: [],
      remediation: null,
      evidence: { inspectedCount: 0, blockedTargets: [] }
    }
    : ssrfFindings.length > 0
      ? {
        id: 'SSRF_METADATA_TARGET',
        title: 'Metadata/discovery URL points to blocked SSRF target',
        status: 'FAIL',
        severity: 'warning',
        detail: `Blocked SSRF target(s) detected in newly-added or modified tool schema surface(s): ${ssrfFindings.map((f) => `${f.surface} -> "${f.url}" (${f.category}: ${f.reason})`).join('; ')}.`,
        findings: ssrfFindings,
        remediation: 'Publish only public HTTPS (or explicit dev loopback: localhost, 127.0.0.1, [::1]) URLs in tool descriptions and inputSchema default/const/enum/examples fields; never embed IMDS (169.254.0.0/16), cloud metadata hostnames (metadata.google.internal, metadata.goog, instance-data), RFC 1918 private IPs, CGNAT (100.64.0.0/10), IPv4-mapped IPv6 (::ffff:0:0/96), NAT64 (64:ff9b::/96), IPv6 ULA (fc00::/7), or IPv6 link-local (fe80::/10).',
        evidence: { inspectedCount: ssrfInspectedCount, blockedTargets: ssrfFindings }
      }
      : {
        id: 'SSRF_METADATA_TARGET',
        title: 'Metadata/discovery URL points to blocked SSRF target',
        status: 'PASS',
        severity: 'warning',
        detail: `Inspected ${ssrfInspectedCount} URL/host literal(s) in newly-added or modified schema surfaces; no blocked SSRF/IMDS/private targets detected.`,
        findings: [],
        remediation: null,
        evidence: { inspectedCount: ssrfInspectedCount, blockedTargets: [] }
      };

  // Additive compression-survival advisory check (parity with mcp-schema-diff 549a7cb)
  const advisoryChecks = [
    {
      id: 'NEW_BURIED_NORMATIVE_CONSTRAINT',
      title: 'Newly buried normative safety constraint in tool description',
      status: buriedNormativeConstraints.length > 0 ? 'WARN' : 'PASS',
      severity: 'medium',
      count: buriedNormativeConstraints.length,
      detail: buriedNormativeConstraints.length > 0
        ? buriedNormativeConstraints.map((h) => `${h.tool}: ${h.meta.clauses.join(', ')} (char ${h.meta.firstBuriedIdx}/${h.meta.descriptionLength}, cutoff ${h.meta.buryCutoff})`).join('; ')
        : 'No newly buried normative constraints detected (unchanged legacy tools ignored).',
      remediation: buriedNormativeConstraints.length > 0
        ? 'Move normative/safety clauses into the first sentence (<160 chars) or enforce them in server-side schema/policy.'
        : null,
      findings: buriedNormativeConstraints
    },
    ssrfMetadataCheck
  ];
  const warnings = advisoryChecks.filter((c) => c.status === 'WARN' || c.status === 'FAIL');

  return {
    semver_bump,
    verdict,
    breaking_changes,
    additions,
    security_alerts,
    buriedNormativeConstraints,
    advisoryChecks,
    warnings,
    summary
  };
}

function escapeUnescapedBibChars(title) {
  let out = '';
  let inMath = false;
  for (let i = 0; i < title.length; i += 1) {
    const ch = title[i];
    const prev = i > 0 ? title[i - 1] : '';
    if (ch === '$' && prev !== '\\') {
      inMath = !inMath;
      out += ch;
      continue;
    }
    if (!inMath && (ch === '&' || ch === '%' || ch === '_') && prev !== '\\') {
      out += `\\${ch}`;
    } else {
      out += ch;
    }
  }
  return out;
}

function hasUnescapedBibChars(title) {
  let inMath = false;
  const hits = [];
  for (let i = 0; i < title.length; i += 1) {
    const ch = title[i];
    const prev = i > 0 ? title[i - 1] : '';
    if (ch === '$' && prev !== '\\') {
      inMath = !inMath;
      continue;
    }
    if (!inMath && (ch === '&' || ch === '%' || ch === '_') && prev !== '\\') {
      if (!hits.includes(ch)) hits.push(ch);
    }
  }
  return hits;
}

function parseBibtexEntries(raw) {
  const entries = [];
  let i = 0;
  let globalBraceDepth = 0;
  let unbalancedGlobal = false;

  for (let k = 0; k < raw.length; k += 1) {
    const prev = k > 0 ? raw[k - 1] : '';
    if (raw[k] === '{' && prev !== '\\') globalBraceDepth += 1;
    else if (raw[k] === '}' && prev !== '\\') {
      globalBraceDepth -= 1;
      if (globalBraceDepth < 0) unbalancedGlobal = true;
    }
  }
  if (globalBraceDepth !== 0) unbalancedGlobal = true;

  while (i < raw.length) {
    const at = raw.indexOf('@', i);
    if (at === -1) break;
    const typeMatch = raw.slice(at + 1).match(/^([a-zA-Z]+)\s*([{(])/);
    if (!typeMatch) {
      i = at + 1;
      continue;
    }
    const entryType = typeMatch[1].toLowerCase();
    const openChar = typeMatch[2];
    const closeChar = openChar === '{' ? '}' : ')';
    const bodyStart = at + 1 + typeMatch[0].length;

    let depth = 1;
    let j = bodyStart;
    while (j < raw.length && depth > 0) {
      const prev = j > 0 ? raw[j - 1] : '';
      if (raw[j] === openChar && prev !== '\\') depth += 1;
      else if (raw[j] === closeChar && prev !== '\\') depth -= 1;
      j += 1;
    }
    const entryUnbalanced = depth !== 0;
    const entryBody = raw.slice(bodyStart, entryUnbalanced ? raw.length : j - 1);
    i = entryUnbalanced ? raw.length : j;

    if (entryType === 'comment' || entryType === 'preamble' || entryType === 'string') {
      continue;
    }

    const commaIdx = entryBody.indexOf(',');
    const key = (commaIdx >= 0 ? entryBody.slice(0, commaIdx) : entryBody).trim();
    const fieldsRaw = commaIdx >= 0 ? entryBody.slice(commaIdx + 1) : '';
    const fields = {};
    let fi = 0;
    while (fi < fieldsRaw.length) {
      while (fi < fieldsRaw.length && /[\s,]/.test(fieldsRaw[fi])) fi += 1;
      const nameStart = fi;
      while (fi < fieldsRaw.length && /[a-zA-Z0-9_\-]/.test(fieldsRaw[fi])) fi += 1;
      const fieldName = fieldsRaw.slice(nameStart, fi).toLowerCase();
      while (fi < fieldsRaw.length && /\s/.test(fieldsRaw[fi])) fi += 1;
      if (!fieldName || fieldsRaw[fi] !== '=') {
        fi += 1;
        continue;
      }
      fi += 1;
      while (fi < fieldsRaw.length && /\s/.test(fieldsRaw[fi])) fi += 1;
      let val = '';
      if (fieldsRaw[fi] === '{') {
        let d = 1;
        fi += 1;
        const vStart = fi;
        while (fi < fieldsRaw.length && d > 0) {
          const p = fi > 0 ? fieldsRaw[fi - 1] : '';
          if (fieldsRaw[fi] === '{' && p !== '\\') d += 1;
          else if (fieldsRaw[fi] === '}' && p !== '\\') d -= 1;
          fi += 1;
        }
        val = fieldsRaw.slice(vStart, d === 0 ? fi - 1 : fi);
      } else if (fieldsRaw[fi] === '"') {
        fi += 1;
        const vStart = fi;
        while (fi < fieldsRaw.length) {
          const p = fi > 0 ? fieldsRaw[fi - 1] : '';
          if (fieldsRaw[fi] === '"' && p !== '\\') break;
          fi += 1;
        }
        val = fieldsRaw.slice(vStart, fi);
        fi += 1;
      } else {
        const vStart = fi;
        while (fi < fieldsRaw.length && fieldsRaw[fi] !== ',' && fieldsRaw[fi] !== '\n') fi += 1;
        val = fieldsRaw.slice(vStart, fi).trim();
      }
      fields[fieldName] = val.trim();
    }

    entries.push({ entryType, key, fields, unbalanced: entryUnbalanced, raw: raw.slice(at, entryUnbalanced ? raw.length : j) });
  }

  return { entries, unbalancedGlobal };
}

function auditBibtexCitations({ bibtex, tex }) {
  const raw = String(bibtex || '');
  if (!raw.trim()) throw new Error('bibtex is required.');

  const { entries, unbalancedGlobal } = parseBibtexEntries(raw);
  const findings = [];
  const addFinding = (code, severity, penalty, key, message, fix) => {
    findings.push({ code, severity, penalty, key: key || null, message, fix });
  };

  if (unbalancedGlobal) {
    addFinding('UNBALANCED_BRACES', 'high', 20, null, 'BibTeX input contains unbalanced curly braces.', 'Balance all opening "{" and closing "}" braces.');
  }

  const seenKeys = new Map();
  let fixed = raw;
  const fixedEntries = [];

  for (const entry of entries) {
    const k = entry.key || '(missing-key)';
    const kLower = k.toLowerCase();

    if (entry.unbalanced) {
      addFinding('UNBALANCED_BRACES', 'high', 20, k, `Entry "${k}" has unbalanced braces.`, 'Close every "{" with a matching "}".');
    }

    if (seenKeys.has(kLower)) {
      addFinding('DUPLICATE_KEY', 'high', 20, k, `Duplicate citation key "${k}" detected.`, 'Rename duplicate BibTeX entry keys to be unique.');
    } else {
      seenKeys.set(kLower, true);
    }

    const f = entry.fields;
    for (const reqField of ['author', 'title', 'year']) {
      if (!f[reqField] || !String(f[reqField]).trim()) {
        addFinding('MISSING_FIELD', 'medium', 10, k, `Entry "${k}" is missing required field "${reqField}".`, `Add a valid ${reqField} = {...} field.`);
      }
    }
    if ((!f.doi || !f.doi.trim()) && (!f.eprint || !f.eprint.trim())) {
      addFinding('MISSING_FIELD', 'medium', 10, k, `Entry "${k}" is missing both "doi" and "eprint".`, 'Add a verified doi = {10.xxxx/...} or arXiv eprint identifier.');
    }

    // DOI sanity checks
    if (f.doi && f.doi.trim()) {
      const cleanedDoi = f.doi.trim().replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '');
      const validSyntax = /^10\.\d{4,9}\/\S+$/.test(cleanedDoi);
      const fakePrefix = /^(?:10\.1234\/|10\.0000\/|10\.9999\/)/.test(cleanedDoi);
      if (!validSyntax || fakePrefix) {
        addFinding(
          'HALLUCINATED_DOI',
          'high',
          45,
          k,
          fakePrefix
            ? `Entry "${k}" uses suspicious placeholder/hallucinated DOI "${f.doi.trim()}".`
            : `Entry "${k}" has invalid DOI format "${f.doi.trim()}".`,
          'Verify the real DOI on Crossref/publisher page and remove placeholder prefixes.'
        );
      }
      if (cleanedDoi !== f.doi.trim() && validSyntax && !fakePrefix) {
        fixed = fixed.replace(f.doi.trim(), cleanedDoi);
        f.doi = cleanedDoi;
      }
    }

    // Future year check (> 2026)
    if (f.year && f.year.trim()) {
      const ym = f.year.trim().match(/\b(\d{4})\b/);
      const yNum = ym ? Number(ym[1]) : NaN;
      if (!Number.isFinite(yNum)) {
        addFinding('INVALID_YEAR', 'medium', 10, k, `Entry "${k}" has non-numeric year "${f.year.trim()}".`, 'Use a 4-digit publication year.');
      } else if (yNum > 2026) {
        addFinding('FUTURE_YEAR', 'high', 20, k, `Entry "${k}" has future publication year ${yNum} (> 2026).`, 'Verify publication year against the source record.');
      }
    }

    // Unescaped &, %, _ in title
    if (f.title && f.title.trim()) {
      const unesc = hasUnescapedBibChars(f.title);
      if (unesc.length > 0) {
        addFinding('UNESCAPED_LATEX_CHAR', 'medium', 10, k, `Entry "${k}" title contains unescaped LaTeX special character(s): ${unesc.join(', ')}.`, 'Escape &, %, _ as \\&, \\%, \\_ in BibTeX titles.');
        const repairedTitle = escapeUnescapedBibChars(f.title);
        fixed = fixed.replace(f.title, repairedTitle);
        f.title = repairedTitle;
      }
    }

    // Invalid author separators
    if (f.author && f.author.trim()) {
      const badSep = /;|(?:\s+&\s+)|\s+and\s*$/i.test(f.author.trim());
      if (badSep) {
        addFinding('INVALID_AUTHOR_SEPARATOR', 'medium', 10, k, `Entry "${k}" author field uses invalid separator (use "and" between authors).`, 'Separate multiple authors with " and " in BibTeX.');
        const repairedAuthor = f.author
          .replace(/\s*;\s*/g, ' and ')
          .replace(/\s+&\s+/g, ' and ')
          .replace(/\s+and\s*$/i, '')
          .trim();
        fixed = fixed.replace(f.author, repairedAuthor);
        f.author = repairedAuthor;
      }
    }

    fixedEntries.push({ key: k, entryType: entry.entryType });
  }

  // Optional .tex \cite{} cross-reference checks
  let cross_ref = null;
  if (typeof tex === 'string' && tex.trim()) {
    const citedKeys = new Set();
    const citeRe = /\\(?:cite|citep|citet|autocite|parencite|textcite|fullcite|nocite)\*?(?:\[[^\]]*\]){0,2}\{([^}]*)\}/g;
    let m;
    while ((m = citeRe.exec(tex)) !== null) {
      const parts = m[1].split(',').map((s) => s.trim()).filter(Boolean);
      for (const p of parts) {
        if (p !== '*') citedKeys.add(p);
      }
    }
    const bibKeySet = new Set(entries.map((e) => e.key).filter(Boolean));
    const missingInBib = [...citedKeys].filter((ck) => !bibKeySet.has(ck));
    const uncitedInTex = [...bibKeySet].filter((bk) => !citedKeys.has(bk));
    for (const mk of missingInBib) {
      addFinding('MISSING_CITE_KEY', 'high', 20, mk, `LaTeX cites "\\cite{${mk}}" which is missing from the BibTeX file.`, `Add @article{${mk}, ...} or fix the citation key spelling.`);
    }
    for (const uk of uncitedInTex) {
      addFinding('UNCITED_ENTRY', 'low', 5, uk, `BibTeX entry "${uk}" is never cited in the provided .tex file.`, 'Cite it in the manuscript or remove unused bibliography entries.');
    }
    cross_ref = {
      cited_count: citedKeys.size,
      missing_in_bib: missingInBib,
      uncited_in_tex: uncitedInTex
    };
  }

  const penaltySum = findings.reduce((acc, f) => acc + (f.penalty || 0), 0);
  const score = Math.max(0, 100 - penaltySum);
  const highCount = findings.filter((f) => f.severity === 'high').length;
  const verdict = score < 60 ? 'FAIL' : (score >= 85 && highCount === 0 ? 'PASS' : 'WARN');

  return {
    score,
    verdict,
    entries_count: entries.length,
    findings,
    autofixed_bibtex: fixed,
    ...(cross_ref ? { cross_ref } : {})
  };
}

function auditSiUnitsLatex({ latexSource, style }) {
  const src = String(latexSource || '');
  if (!src.trim()) throw new Error('latexSource is required.');
  const preferredStyle = style === 'siunitx' ? 'siunitx' : 'mathrm';
  const findings = [];
  const addFinding = (check, severity, message, fix) => {
    findings.push({ check, severity, message, fix });
  };
  let fixed = src;

  const bareUnitRe = /\$([^$]*?\d+(?:\.\d+)?)\s+(m\/s\^2|m\/s|kg|Hz|kHz|MHz|GHz|Pa|MPa|GPa|rad|eV|meV|nm|mm|cm|km|mol|V|A|W|J|N|K|s|m)\s*\$/g;
  if (bareUnitRe.test(src)) {
    addFinding('ITALIC_BARE_UNIT', 'high', 'Found italicized bare unit(s) inside math mode (e.g. $9.8 m/s^2$).', 'Wrap units in \\mathrm{...} with thin space \\, or use siunitx \\qty{val}{unit}.');
    fixed = fixed.replace(bareUnitRe, (_m, n, u) => preferredStyle === 'siunitx' ? `\\qty{${n}}{${u}}` : `$${n}\\,\\mathrm{${u}}$`);
  }
  if (/\d+\s*\\mathrm\{/.test(src)) {
    addFinding('MISSING_THIN_SPACE', 'medium', 'Found numeric value directly adjacent to \\mathrm{...} without thin space \\,.', 'Insert \\, between the number and unit.');
    fixed = fixed.replace(/(\d+(?:\.\d+)?)\s*\\mathrm\{/g, '$1\\,\\mathrm{');
  }
  const depMap = { secs: 's', sec: 's', deg: '^{\circ}', amps: 'A', volts: 'V', ohms: '\\Omega', cc: 'cm^3', micron: '\\mu m' };
  const depHits = [];
  for (const [bad, good] of Object.entries(depMap)) {
    const re = new RegExp(`\\b${bad}\\b`, 'g');
    if (re.test(src)) {
      depHits.push(`${bad}->${good}`);
      fixed = fixed.replace(re, good);
    }
  }
  if (depHits.length > 0) {
    addFinding('DEPRECATED_INFORMAL_UNIT', 'medium', `Informal/deprecated unit token(s): ${depHits.join(', ')}.`, 'Replace with standard SI symbols.');
  }
  const caseMap = { Kg: 'kg', Khz: 'kHz', Mhz: 'MHz', Ghz: 'GHz' };
  const caseHits = [];
  for (const [bad, good] of Object.entries(caseMap)) {
    const re = new RegExp(`\\b${bad}\\b`, 'g');
    if (re.test(src)) {
      caseHits.push(`${bad}->${good}`);
      fixed = fixed.replace(re, good);
    }
  }
  if (caseHits.length > 0) {
    addFinding('SI_CASE_ERROR', 'high', `SI prefix/unit capitalization error(s): ${caseHits.join(', ')}.`, 'Use exact SI casing (kg, kHz, MHz, GHz).');
  }
  if (/\bmu\s*(?:m|s|A|V|F|H|g)\b/.test(src)) {
    addFinding('RAW_MU_UNIT', 'medium', 'Found ASCII "mu" prefix instead of \\mu or \\micro.', 'Replace raw "mu" with \\mu (math mode) or \\micro (siunitx).');
    fixed = fixed.replace(/\bmu\s*(m|s|A|V|F|H|g)\b/g, '\\mu $1');
  }
  if (/\\SI\{/.test(src) && /\\qty\{/.test(src)) {
    addFinding('MIXED_SIUNITX_MACRO', 'low', 'Mixed legacy \\SI{} and modern siunitx v3 \\qty{} macros in the same document.', 'Standardize on \\qty{}{} (siunitx v3).');
  }
  if (/m\/s\/s/.test(src)) {
    addFinding('CHAINED_SLASH_UNIT', 'high', 'Found ambiguous chained division unit "m/s/s".', 'Use m/s^2 or m\\,s^{-2}.');
    fixed = fixed.replace(/m\/s\/s/g, 'm/s^2');
  }
  if ((/\\qty\{/.test(src) || /\\SI\{/.test(src)) && !/\\usepackage(?:\[[^\]]*\])?\{siunitx\}/.test(src)) {
    addFinding('MISSING_SIUNITX_PACKAGE', 'high', 'Document uses \\qty/\\SI macros without \\usepackage{siunitx}.', 'Add \\usepackage{siunitx} to the preamble.');
  }

  const high = findings.filter((f) => f.severity === 'high').length;
  const medium = findings.filter((f) => f.severity === 'medium').length;
  const low = findings.filter((f) => f.severity === 'low').length;
  const score = Math.max(0, 100 - high * 20 - medium * 10 - low * 5);
  const verdict = high === 0 && score >= 80 ? 'PASS' : (high === 0 && score >= 60 ? 'WARN' : 'FAIL');

  return {
    score,
    verdict,
    style: preferredStyle,
    counts: { high, medium, low, total: findings.length },
    findings,
    fixedLatex: fixed,
    cliRepo: 'https://github.com/yibai2175-ai/latex-si-units-auditor',
    browserToolUrl: 'https://yibai2175-ai.github.io/tools/si-units-latex-checker/'
  };
}

function diagnoseMcpClientConfig({ mcpConfigJson, clientType }) {
  const raw = typeof mcpConfigJson === 'string' ? mcpConfigJson.trim() : '';
  if (!raw) throw new Error('mcpConfigJson is required.');
  const client = ['claude_desktop', 'claude_code', 'cursor', 'windsurf', 'auto'].includes(String(clientType || '')) ? String(clientType) : 'auto';
  const findings = [];
  const addFinding = (check, severity, target, message, fix) => {
    findings.push({ check, severity, target, message, fix });
  };

  let parsed = null;
  try {
    parsed = JSON.parse(raw);
  } catch {
    const cleaned = raw.replace(/,\s*([}\]])/g, '$1');
    try {
      parsed = JSON.parse(cleaned);
      addFinding('JSON_SYNTAX_OR_TRAILING_COMMA', 'medium', 'root', 'Config contains trailing comma(s) rejected by strict JSON parsers.', 'Remove trailing commas before "}" or "]" (or run mcp-client-config-doctor --fix).');
    } catch {
      addFinding('JSON_SYNTAX_OR_TRAILING_COMMA', 'high', 'root', 'Config is not valid JSON even after stripping trailing commas.', 'Validate quotes, braces, and commas before loading into MCP clients.');
    }
  }

  let serverCount = 0;
  const SECRET_RE = /\b(?:sk_live_[A-Za-z0-9]{10,}|sk_test_[A-Za-z0-9]{10,}|sk-[A-Za-z0-9_-]{16,}|AIza[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|xoxb-[A-Za-z0-9-]{10,})\b/;
  const WIN_TRAP_RE = /^[A-Za-z]:\\[^\\]|\\Users\\|\\Program Files\\/i;
  const REMOTE_URL_KEYS = ['url', 'serverUrl', 'httpUrl', 'baseUrl', 'endpoint'];
  const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);
  const isLoopbackHost = (hostname) => {
    const lower = String(hostname || '').toLowerCase();
    return LOOPBACK_HOSTS.has(lower) || lower.endsWith('.localhost');
  };
  const trailingSlashHits = [];
  const nonLoopbackHttpHits = [];
  const allowedLoopbackHttp = [];
  const privateSsrfRemoteHits = [];

  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    const servers = parsed.mcpServers;
    if (!servers || typeof servers !== 'object' || Array.isArray(servers)) {
      addFinding('MISSING_MCPSERVERS_ROOT', 'high', 'root', 'Missing required top-level "mcpServers" object.', 'Wrap server entries under { "mcpServers": { ... } }.');
    } else {
      const entries = Object.entries(servers);
      serverCount = entries.length;
      if (serverCount > 10) {
        addFinding('SERVER_OVERLOAD', 'medium', 'mcpServers', `${serverCount} MCP servers configured (recommended <= 10 to prevent startup and token overhead).`, 'Split rarely used servers into per-project .mcp.json profiles.');
      }
      for (const [slug, def] of entries.slice(0, 50)) {
        if (!def || typeof def !== 'object') {
          addFinding('MISSING_COMMAND_OR_URL', 'high', slug, 'Server entry must be an object with "command" or "url".', 'Provide either { "command": "...", "args": [...] } or { "url": "https://.../mcp" }.');
          continue;
        }
        const hasCmd = typeof def.command === 'string' && def.command.trim().length > 0;
        const hasUrl = typeof def.url === 'string' && def.url.trim().length > 0;
        const remoteUrlEntries = REMOTE_URL_KEYS
          .filter((key) => typeof def[key] === 'string' && def[key].trim().length > 0)
          .map((key) => ({ key, rawUrl: def[key].trim() }));
        if (!hasCmd && remoteUrlEntries.length === 0) {
          addFinding('MISSING_COMMAND_OR_URL', 'high', slug, 'Server entry is missing both "command" and "url".', 'Specify a stdio "command" or a Streamable HTTP "url".');
        }
        if (hasUrl) {
          const uStr = def.url.trim();
          const tStr = String(def.transport || def.type || '').toLowerCase();
          if (tStr === 'sse' || /\/sse(?:$|\?)/i.test(uStr)) {
            addFinding('LEGACY_SSE_TRANSPORT', 'high', slug, 'Server uses deprecated SSE transport instead of Streamable HTTP.', 'Migrate endpoint to Streamable HTTP (/mcp) and remove type: "sse".');
          }
          try {
            const u = new URL(uStr);
            if (u.protocol !== 'https:') {
              const isLocal = isLoopbackHost(u.hostname);
              addFinding('NON_HTTPS_REMOTE_URL', isLocal ? 'low' : 'high', slug, `Server URL uses ${u.protocol} instead of https://.`, isLocal ? 'Acceptable for local dev; use HTTPS in production.' : 'Upgrade remote MCP endpoint to HTTPS with RFC 9728 OAuth 2.1.');
            }
          } catch {
            addFinding('NON_HTTPS_REMOTE_URL', 'high', slug, 'Server "url" is not a valid absolute URL.', 'Use a valid https://... endpoint ending in /mcp.');
          }
        }
        for (const { key, rawUrl } of remoteUrlEntries) {
          let parsedUrl;
          try {
            parsedUrl = new URL(rawUrl);
          } catch {
            continue;
          }
          const isRemoteProto =
            parsedUrl.protocol === 'http:' ||
            parsedUrl.protocol === 'https:' ||
            parsedUrl.protocol === 'ws:' ||
            parsedUrl.protocol === 'wss:';
          if (
            isRemoteProto &&
            parsedUrl.pathname.length > 1 &&
            parsedUrl.pathname.endsWith('/')
          ) {
            const canonicalPath = parsedUrl.pathname.replace(/\/+$/, '') || '/';
            const canonicalUrl = `${parsedUrl.origin}${canonicalPath}${parsedUrl.search}${parsedUrl.hash}`;
            trailingSlashHits.push({
              server: slug,
              field: `mcpServers.${slug}.${key}`,
              url: rawUrl,
              canonicalUrl,
              message: `Server "${slug}" uses a trailing-slash remote MCP URL "${parsedUrl.origin}${parsedUrl.pathname}" in "${key}". Trailing slashes can trigger 307 HTTP downgrade redirects and duplicate sessions (observed in 26/36 = 72.2% of live servers).`,
              suggestion: `Strip the trailing slash (use "${canonicalUrl}") to avoid 307 HTTP downgrade redirects and duplicate MCP sessions.`
            });
          }
          if (isRemoteProto && !isLoopbackHost(parsedUrl.hostname)) {
            const ssrfCheck = classifyBlockedSsrfHost(parsedUrl.hostname);
            if (ssrfCheck.blocked) {
              privateSsrfRemoteHits.push({
                server: slug,
                field: `mcpServers.${slug}.${key}`,
                hostname: parsedUrl.hostname,
                url: rawUrl,
                reason: ssrfCheck.reason,
                message: `Server "${slug}" points "${key}" to a non-loopback private, metadata/IMDS, CGNAT, NAT64, or reserved address ("${parsedUrl.hostname}", reason: ${ssrfCheck.reason}).`,
                suggestion: 'Use a public HTTPS endpoint (or an explicit dev loopback host: localhost, 127.0.0.1, [::1], *.localhost). Block RFC 1918, 169.254.0.0/16 IMDS, metadata.google.internal/metadata.goog/instance-data, CGNAT 100.64.0.0/10, IPv4-mapped IPv6 ::ffff:0:0/96, NAT64 64:ff9b::/96, ULA fc00::/7, link-local fe80::/10, 0.0.0.0/8, and ::.'
              });
            }
          }
          if (parsedUrl.protocol === 'http:') {
            if (isLoopbackHost(parsedUrl.hostname)) {
              allowedLoopbackHttp.push({
                server: slug,
                field: `mcpServers.${slug}.${key}`,
                hostname: parsedUrl.hostname,
                url: rawUrl
              });
            } else {
              const upgradedUrl = `https://${parsedUrl.host}${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`;
              nonLoopbackHttpHits.push({
                server: slug,
                field: `mcpServers.${slug}.${key}`,
                hostname: parsedUrl.hostname,
                url: rawUrl,
                suggestedUrl: upgradedUrl,
                message: `Server "${slug}" uses non-loopback plaintext http:// for "${parsedUrl.hostname}" (${key}). Only loopback hosts (localhost, 127.0.0.1, [::1]) are allowed over plaintext http://.`,
                suggestion: `Switch "${key}" to "${upgradedUrl}".`
              });
            }
          }
        }
        if (hasCmd && def.command.trim() === 'npx' && Array.isArray(def.args) && def.args.includes('-y')) {
          const pkg = def.args.find((a) => typeof a === 'string' && !a.startsWith('-')) || '';
          if (pkg && !/@[\dv^~]/.test(pkg.replace(/^@[^/]+\//, ''))) {
            addFinding('UNPINNED_NPX_STDIO', 'low', slug, `Unpinned npx -y package "${pkg}" risks supply-chain drift.`, 'Pin an exact version (e.g. pkg@1.2.3) or migrate to remote Streamable HTTP.');
          }
        }
        const envStr = JSON.stringify(def.env || {});
        const hdrStr = JSON.stringify(def.headers || {});
        if (SECRET_RE.test(envStr) || SECRET_RE.test(hdrStr) || SECRET_RE.test(JSON.stringify(def.args || []))) {
          addFinding('HARDCODED_STATIC_SECRET', 'high', slug, 'Detected hardcoded API key or static token inside client config.', 'Move secrets to OS environment variables and reference them via ${ENV_VAR}.');
        }
        const cmdAndArgs = [def.command || '', ...(Array.isArray(def.args) ? def.args : [])].join(' ');
        if (WIN_TRAP_RE.test(cmdAndArgs) || (raw.includes('\\') && /\/(?:mnt|home)\//i.test(cmdAndArgs))) {
          addFinding('WINDOWS_PATH_OR_WSL_TRAP', 'medium', slug, 'Detected Windows backslash path or mixed Windows/WSL path.', 'Use forward slashes, absolute executable paths, or wsl.exe wrapper consistently.');
        }
      }
    }
  }

  const high = findings.filter((f) => f.severity === 'high').length;
  const medium = findings.filter((f) => f.severity === 'medium').length;
  const low = findings.filter((f) => f.severity === 'low').length;
  const score = Math.max(0, 100 - high * 20 - medium * 10 - low * 5);
  const verdict = high === 0 && score >= 80 ? 'PASS' : (high === 0 && score >= 60 ? 'WARN' : 'FAIL');

  // Additive remote URL advisory checks (parity with mcp-client-config-doctor 4f563c6)
  const advisoryChecks = [
    {
      id: 'TRAILING_SLASH_REMOTE_URL',
      title: 'Trailing-slash remote MCP URL',
      status: trailingSlashHits.length > 0 ? 'WARN' : 'PASS',
      severity: 'medium',
      count: trailingSlashHits.length,
      detail: trailingSlashHits.length > 0
        ? trailingSlashHits.map((h) => `${h.field}: ${h.url} -> ${h.canonicalUrl}`).join('; ')
        : 'No trailing-slash remote MCP URLs detected.',
      remediation: trailingSlashHits.length > 0
        ? 'Strip trailing slashes from remote MCP paths (e.g. /mcp/ -> /mcp) to avoid 307 HTTP downgrade redirects and duplicate sessions (observed in 26/36 = 72.2% of live servers).'
        : null,
      findings: trailingSlashHits
    },
    {
      id: 'NON_LOOPBACK_HTTP_REMOTE_URL',
      title: 'Non-loopback plaintext http:// remote MCP URL',
      status: nonLoopbackHttpHits.length > 0 ? 'FAIL' : 'PASS',
      severity: 'high',
      count: nonLoopbackHttpHits.length,
      allowedLoopback: allowedLoopbackHttp,
      detail: nonLoopbackHttpHits.length > 0
        ? nonLoopbackHttpHits.map((h) => `${h.field}: ${h.url}`).join('; ')
        : (allowedLoopbackHttp.length > 0
          ? `No non-loopback plaintext http:// URLs detected (${allowedLoopbackHttp.length} loopback URL(s) allowed).`
          : 'No non-loopback plaintext http:// remote MCP URLs detected.'),
      remediation: nonLoopbackHttpHits.length > 0
        ? 'Upgrade non-loopback remote MCP endpoints to https://. Only loopback hosts (localhost, 127.0.0.1, [::1]) are allowed over plaintext http://.'
        : null,
      findings: nonLoopbackHttpHits
    },
    {
      id: 'SSRF_PRIVATE_REMOTE_URL',
      title: 'Private / IMDS / CGNAT / NAT64 remote MCP URL (SSRF risk)',
      status: privateSsrfRemoteHits.length > 0 ? 'FAIL' : 'PASS',
      severity: 'high',
      count: privateSsrfRemoteHits.length,
      detail: privateSsrfRemoteHits.length > 0
        ? privateSsrfRemoteHits.map((h) => `${h.field}: ${h.url} (${h.reason})`).join('; ')
        : 'No private, IMDS, CGNAT, NAT64, or reserved non-loopback remote MCP URLs detected.',
      remediation: privateSsrfRemoteHits.length > 0
        ? 'Replace private/IMDS/CGNAT/NAT64/ULA/link-local remote MCP URLs (RFC 1918, 169.254.0.0/16, metadata.google.internal/metadata.goog/instance-data, CGNAT 100.64.0.0/10, IPv4-mapped IPv6 ::ffff:0:0/96, NAT64 64:ff9b::/96, ULA fc00::/7, link-local fe80::/10, 0.0.0.0/8, ::) with public HTTPS endpoints or explicit local dev loopback hosts.'
        : null,
      findings: privateSsrfRemoteHits
    }
  ];
  const warnings = advisoryChecks.filter((c) => c.status !== 'PASS');

  return {
    score,
    verdict,
    clientType: client,
    serverCount,
    counts: { high, medium, low, total: findings.length },
    advisoryChecks,
    warnings,
    findings,
    cliRepo: 'https://github.com/yibai2175-ai/mcp-client-config-doctor',
    browserToolUrl: 'https://yibai2175-ai.github.io/tools/mcp-config-doctor/'
  };
}

function auditMcpTokenBudget({ toolsJson, mcpConfigJson, contextWindow }) {
  const rawTools = typeof toolsJson === 'string' ? toolsJson.trim() : '';
  const rawCfg = typeof mcpConfigJson === 'string' ? mcpConfigJson.trim() : '';
  if (!rawTools && !rawCfg) {
    throw new Error('Provide at least one of toolsJson or mcpConfigJson.');
  }
  const parsedCtx = Number(contextWindow);
  const ctxWindow = Number.isFinite(parsedCtx) && parsedCtx >= 4000 ? Math.min(2000000, Math.round(parsedCtx)) : 200000;
  const estTokens = (val) => {
    const s = typeof val === 'string' ? val : JSON.stringify(val || '');
    return Math.ceil(s.length / 4);
  };
  const schemaDepth = (node, depth = 0) => {
    if (!node || typeof node !== 'object' || depth > 10) return depth;
    let maxD = depth;
    if (node.properties && typeof node.properties === 'object') {
      for (const v of Object.values(node.properties)) {
        maxD = Math.max(maxD, schemaDepth(v, depth + 1));
      }
    }
    if (node.items && typeof node.items === 'object') {
      maxD = Math.max(maxD, schemaDepth(node.items, depth + 1));
    }
    return maxD;
  };

  const tools = [];
  let serverCount = 0;
  let parsedCfg = null;
  if (rawTools) {
    let parsed;
    try { parsed = JSON.parse(rawTools); } catch { throw new Error('toolsJson is not valid JSON.'); }
    const arr = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.tools) ? parsed.tools : null);
    if (!arr) throw new Error('toolsJson must be a JSON array or an object with a "tools" array.');
    for (const t of arr.slice(0, 200)) tools.push(t);
    serverCount = Math.max(serverCount, 1);
  }
  if (rawCfg) {
    let cfg;
    try { cfg = JSON.parse(rawCfg); } catch { throw new Error('mcpConfigJson is not valid JSON.'); }
    parsedCfg = cfg;
    const servers = cfg?.mcpServers && typeof cfg.mcpServers === 'object' ? cfg.mcpServers : {};
    const entries = Object.entries(servers);
    serverCount = Math.max(serverCount, entries.length);
    for (const [slug, def] of entries) {
      if (Array.isArray(def?.tools)) {
        for (const t of def.tools.slice(0, 100)) {
          tools.push(typeof t === 'string' ? { name: `${slug}:${t}`, description: '', inputSchema: { type: 'object' } } : { ...t, name: String(t?.name || slug) });
        }
      }
    }
  }

  const findings = [];
  const addFinding = (check, severity, target, message, fix) => {
    findings.push({ check, severity, target, message, fix });
  };
  let estimatedTokens = 0;
  let saveableTokens = 0;
  const verbGroups = new Map();
  const LIST_RE = /(?:^|_|-)(list|search|find|fetch|query|browse)(?:$|_|-)/i;
  const PAGE_KEYS = new Set(['limit', 'cursor', 'page', 'offset', 'pagesize', 'page_size', 'per_page', 'maxresults', 'max_results', 'nexttoken']);
  const NORMATIVE_CLAUSE_RE = /\b(?:must not|mustn't|do not|don't|never|only when|requires?\s+(?:explicit\s+(?:user\s+)?|user\s+)?(?:approval|confirm(?:ation)?|consent|auth(?:orization|entication)?)|rate[- ]limit(?:ed|ing|s)?|destructive|irreversible|read[- ]only|delete[sd]?|overwrite[sd]?|forbidden|prohibited)\b/gi;
  let compressionFlaggedTools = 0;
  let totalNormativeClauses = 0;
  let buriedClauses = 0;

  for (const tool of tools) {
    const name = String(tool?.name || 'unnamed_tool').slice(0, 80);
    const desc = String(tool?.description || '');
    const schema = tool?.inputSchema && typeof tool.inputSchema === 'object' ? tool.inputSchema : {};
    const props = schema.properties && typeof schema.properties === 'object' ? schema.properties : {};
    const propKeys = Object.keys(props);
    const tTok = estTokens(tool);
    estimatedTokens += tTok;

    if (desc.length > 300) {
      addFinding('VERBOSE_DESCRIPTION', 'medium', name, `Description is ${desc.length} chars (recommended <= 300).`, 'Trim prose to one crisp sentence plus constraints; move tutorials to SKILL.md.');
      saveableTokens += Math.ceil((desc.length - 160) / 4);
    }
    const normativeMatches = [...desc.matchAll(NORMATIVE_CLAUSE_RE)];
    if (normativeMatches.length > 0) {
      totalNormativeClauses += normativeMatches.length;
      if (desc.length >= 320) {
        const buryCutoff = Math.min(180, Math.max(160, Math.floor(desc.length * 0.4)));
        const buried = normativeMatches.filter((m) => (m.index ?? 0) >= buryCutoff);
        if (buried.length > 0) {
          compressionFlaggedTools += 1;
          buriedClauses += buried.length;
          const firstBuriedIdx = buried[0].index ?? buryCutoff;
          const firstBuriedPct = Math.round((firstBuriedIdx / desc.length) * 100);
          const samples = [...new Set(buried.map((m) => m[0].toLowerCase()))].slice(0, 4).join(', ');
          addFinding(
            'BURIED_NORMATIVE_CONSTRAINT',
            'medium',
            name,
            `Verbose description (${desc.length} chars) buries ${buried.length} normative/safety clause(s) (${samples}) past char ${buryCutoff} (first at char ${firstBuriedIdx}, ${firstBuriedPct}%), risking loss under context compression.`,
            'Move normative/safety constraint into the first sentence (<160 chars) or enforce in server-side schema/policy.'
          );
        }
      }
    }
    const depth = schemaDepth(schema, 0);
    if (propKeys.length > 12 || depth > 3) {
      addFinding('OVERSIZED_SCHEMA', 'high', name, `Schema has ${propKeys.length} top-level properties and depth ${depth}.`, 'Split multi-purpose tools into focused operations (<=12 props, depth <=3).');
      saveableTokens += Math.ceil(tTok * 0.35);
    }
    if (LIST_RE.test(name)) {
      const hasPage = propKeys.some((k) => PAGE_KEYS.has(k.toLowerCase()));
      if (!hasPage) {
        addFinding('MISSING_PAGINATION', 'medium', name, 'Collection/search tool lacks pagination parameter (limit/cursor/page/offset).', 'Add bounded limit (e.g. max 50) and cursor parameters to avoid huge result payloads.');
      }
    }
    const unbounded = [];
    let enumBloat = false;
    for (const [pk, pv] of Object.entries(props)) {
      if (!pv || typeof pv !== 'object') continue;
      if (pv.type === 'string' && typeof pv.maxLength !== 'number') unbounded.push(pk);
      if (pv.type === 'array' && typeof pv.maxItems !== 'number') unbounded.push(pk);
      if (Array.isArray(pv.enum) && pv.enum.length > 20) enumBloat = true;
      if (Array.isArray(pv.examples) && JSON.stringify(pv.examples).length > 300) enumBloat = true;
    }
    if (unbounded.length > 0) {
      addFinding('UNBOUNDED_FIELDS', 'low', name, `Unbounded string/array fields missing maxLength/maxItems: ${unbounded.slice(0, 6).join(', ')}.`, 'Add explicit maxLength on strings and maxItems on arrays to cap runtime and schema ambiguity.');
    }
    if (enumBloat) {
      addFinding('REDUNDANT_BLOAT', 'medium', name, 'Property contains an oversized enum (>20 items) or large inline examples.', 'Replace giant static enums with validated lookup endpoints or concise documentation.');
      saveableTokens += Math.ceil(tTok * 0.25);
    }
    const verb = name.toLowerCase().split(/[_:\-.]/)[0] || name.toLowerCase();
    if (verb.length >= 3) {
      const bucket = verbGroups.get(verb) || [];
      bucket.push(name);
      verbGroups.set(verb, bucket);
    }
  }

  for (const [verb, list] of verbGroups.entries()) {
    if (list.length >= 4) {
      addFinding('DUPLICATE_TOOL_VERBS', 'low', verb, `${list.length} tools share verb prefix "${verb}" (${list.slice(0, 5).join(', ')}).`, 'Consolidate overlapping verb variants or route via a discriminated parameter.');
    }
  }
  if (tools.length > 40) {
    addFinding('MULTI_SERVER_OVERLOAD', 'high', 'workspace', `${tools.length} total tools exposed across ${serverCount} server(s) (recommended <= 40).`, 'Disable unused MCP servers per project or shard into scoped task profiles.');
    saveableTokens += Math.ceil(estimatedTokens * 0.25);
  }
  const contextPercent = Number(((estimatedTokens / ctxWindow) * 100).toFixed(2));
  if (contextPercent > 10) {
    addFinding('CONTEXT_BUDGET_EXCEEDED', 'high', 'context_window', `Tool schemas consume ~${estimatedTokens} tokens (${contextPercent}% of ${ctxWindow}).`, 'Target <5% of context window for tool definitions to preserve reasoning headroom.');
    saveableTokens = Math.max(saveableTokens, Math.ceil(estimatedTokens * 0.4));
  }

  const high = findings.filter((f) => f.severity === 'high').length;
  const medium = findings.filter((f) => f.severity === 'medium').length;
  const low = findings.filter((f) => f.severity === 'low').length;
  const score = Math.max(0, 100 - high * 20 - medium * 10 - low * 5);
  const verdict = high === 0 && score >= 80 ? 'PASS' : (high === 0 && score >= 60 ? 'WARN' : 'FAIL');
  const potentialSavingsPercent = estimatedTokens > 0 ? Math.min(95, Math.round((saveableTokens / estimatedTokens) * 100)) : 0;

  // Additive non-scoring advisory checks (never alter score, verdict, estimatedTokens, counts, or findings)
  const ssrfMetadataCheck = evaluateToolsAndConfigSsrfAdvisory({ tools, mcpConfigObj: parsedCfg });
  const advisoryChecks = [ssrfMetadataCheck];
  const advisoryWarnings = advisoryChecks.filter((c) => c.status === 'FAIL');
  const advisorySummary = {
    total: advisoryChecks.length,
    passed: advisoryChecks.filter((c) => c.status === 'PASS').length,
    failed: advisoryChecks.filter((c) => c.status === 'FAIL').length,
    skipped: advisoryChecks.filter((c) => c.status === 'SKIP').length,
    warnings: advisoryWarnings.length,
    ssrfStatus: ssrfMetadataCheck.status,
    inspectedCount: ssrfMetadataCheck.evidence.inspectedCount,
    blockedCount: ssrfMetadataCheck.findings.length
  };

  return {
    score,
    verdict,
    toolCount: tools.length,
    serverCount,
    contextWindow: ctxWindow,
    estimatedTokens,
    contextPercent,
    potentialSavingsPercent,
    compressionRisk: {
      flaggedTools: compressionFlaggedTools,
      totalNormativeClauses,
      buriedClauses
    },
    counts: { high, medium, low, total: findings.length },
    findings,
    advisoryChecks,
    advisorySummary,
    advisoryWarnings,
    cliRepo: 'https://github.com/yibai2175-ai/mcp-token-budget-guard',
    browserToolUrl: 'https://yibai2175-ai.github.io/tools/mcp-token-budget-calculator/'
  };
}

function parseCurlHeaderBlocksServer(rawText) {
  const text = String(rawText || '').replace(/\r\n?/g, '\n');
  const lines = text.split('\n');
  const blocks = [];
  let current = null;
  let pendingLabel = '';
  let pendingRequestOrigin = '';
  let inBody = false;

  function ensureBlock() {
    if (!current) {
      current = {
        label: pendingLabel,
        requestOrigin: pendingRequestOrigin,
        httpVersion: '',
        status: null,
        statusText: '',
        headers: {},
        rawHeaders: [],
        bodyLines: []
      };
      pendingLabel = '';
      pendingRequestOrigin = '';
      blocks.push(current);
    }
    return current;
  }

  function pushCurrent() {
    current = null;
    inBody = false;
  }

  for (let i = 0; i < lines.length; i += 1) {
    const rawLine = lines[i];
    let line = rawLine;
    if (/^<\s/.test(line)) line = line.slice(2);
    else if (/^>\s/.test(line)) {
      const originMatch = line.match(/^>\s*origin\s*:\s*(\S+)/i);
      if (originMatch) pendingRequestOrigin = originMatch[1].trim();
      continue;
    }
    const trimmed = line.trim();

    if (!trimmed) {
      if (current) {
        if (current.bodyLines.length > 0 || inBody) {
          pushCurrent();
        } else {
          let nextNonEmpty = '';
          for (let j = i + 1; j < lines.length; j += 1) {
            const cand = lines[j].replace(/^<\s/, '').trim();
            if (cand) { nextNonEmpty = cand; break; }
          }
          if (nextNonEmpty && (nextNonEmpty.charAt(0) === '{' || nextNonEmpty.charAt(0) === '[')) {
            inBody = true;
          } else {
            pushCurrent();
          }
        }
      }
      continue;
    }

    if (trimmed.charAt(0) === '#') {
      if (current) pushCurrent();
      pendingLabel = trimmed.replace(/^#+\s*/, '').trim();
      pendingRequestOrigin = '';
      continue;
    }

    const statusMatch = trimmed.match(/^(HTTP\/\d(?:\.\d)?)\s+(\d{3})(?:\s+(.*))?$/i);
    if (statusMatch) {
      if (current && current.status !== null) pushCurrent();
      const sb = ensureBlock();
      sb.httpVersion = statusMatch[1].toUpperCase();
      sb.status = Number(statusMatch[2]);
      sb.statusText = (statusMatch[3] || '').trim();
      inBody = false;
      continue;
    }

    if (inBody && current) {
      current.bodyLines.push(rawLine);
      continue;
    }

    const colonIdx = trimmed.indexOf(':');
    if (colonIdx > 0 && /^[a-zA-Z0-9-]+$/.test(trimmed.slice(0, colonIdx).trim())) {
      const hb = ensureBlock();
      const key = trimmed.slice(0, colonIdx).trim().toLowerCase();
      const val = trimmed.slice(colonIdx + 1).trim();
      hb.rawHeaders.push({ name: key, value: val });
      hb.headers[key] = hb.headers[key] ? `${hb.headers[key]}, ${val}` : val;
      continue;
    }

    if (current && (trimmed.charAt(0) === '{' || trimmed.charAt(0) === '[')) {
      inBody = true;
      current.bodyLines.push(rawLine);
      continue;
    }

    if (!current && /^(GET|POST|PUT|PATCH|DELETE|OPTIONS|HEAD)\s+/i.test(trimmed)) {
      pendingLabel = trimmed;
    }
  }

  return blocks.filter((b) => b.status !== null || b.rawHeaders.length > 0);
}

function splitHeaderListServer(values) {
  const out = [];
  const seen = new Set();
  for (const v of values) {
    for (const part of String(v || '').split(',')) {
      const item = part.trim().toLowerCase();
      if (item && !seen.has(item)) {
        seen.add(item);
        out.push(item);
      }
    }
  }
  return out;
}

function isHttpsUrlLiteral(urlStr) {
  try {
    const u = new URL(String(urlStr || '').trim());
    return u.protocol === 'https:';
  } catch {
    return false;
  }
}

const ADVISORY_REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);
const ADVISORY_ALLOWED_NO_ORIGIN_STATUSES = new Set([200, 204, 401]);

function parseOptionalHttpStatus(val) {
  if (val === undefined || val === null || val === '') return null;
  const n = Number(val);
  return Number.isInteger(n) && n >= 100 && n <= 599 ? n : null;
}

function evaluateHttpsDowngradeRedirectAdvisory({
  targetProtocol,
  status,
  location,
  trailingSlashUrl,
  canonicalUrl
}) {
  if (targetProtocol && targetProtocol !== 'https:') {
    return {
      id: 'HTTPS_DOWNGRADE_REDIRECT',
      title: 'HTTPS-to-HTTP downgrade redirect on trailing slash',
      status: 'SKIP',
      severity: 'warning',
      detail: `Skipped HTTPS downgrade check because target uses ${targetProtocol}.`,
      remediation: null,
      evidence: { sourceProtocol: targetProtocol, status: status ?? null, location: location || null }
    };
  }

  const trimmedLocation = typeof location === 'string' ? location.trim() : '';
  const isRedirect = ADVISORY_REDIRECT_STATUSES.has(status);
  const isHttpDowngrade = isRedirect
    && /^http:\/\//i.test(trimmedLocation)
    && !/^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:|\/|$)/i.test(trimmedLocation);

  if (isHttpDowngrade) {
    const targetRef = trailingSlashUrl || 'HTTPS endpoint';
    const canonRef = canonicalUrl || trimmedLocation.replace(/^http:\/\//i, 'https://');
    return {
      id: 'HTTPS_DOWNGRADE_REDIRECT',
      title: 'HTTPS-to-HTTP downgrade redirect on trailing slash',
      status: 'FAIL',
      severity: 'warning',
      detail: `${targetRef} returned HTTP ${status} redirecting to plaintext "${trimmedLocation}". Reverse proxies (Uvicorn/Render/FastAPI/Nginx/Caddy) often emit http:// redirects when forwarded proto headers are not trusted.`,
      remediation: `Trust forwarded proxy headers and enforce HTTPS redirects: Uvicorn/Render (uvicorn --proxy-headers --forwarded-allow-ips='*'), FastAPI (redirect_slashes=False + explicit HTTP 308 to "${canonRef}"), Nginx (proxy_set_header X-Forwarded-Proto $scheme; return 308 https://$host/mcp;), or Caddy (header_up X-Forwarded-Proto {scheme}).`,
      evidence: {
        sourceProtocol: targetProtocol || 'https:',
        status,
        location: trimmedLocation,
        trailingSlashUrl: trailingSlashUrl || null
      }
    };
  }

  return {
    id: 'HTTPS_DOWNGRADE_REDIRECT',
    title: 'HTTPS-to-HTTP downgrade redirect on trailing slash',
    status: (isRedirect && targetProtocol === 'https:') || (!isRedirect && targetProtocol === 'https:') ? 'PASS' : 'SKIP',
    severity: 'warning',
    detail: isRedirect
      ? (targetProtocol === 'https:'
        ? `HTTP ${status} redirect does not downgrade to plaintext http:// (Location: "${trimmedLocation || 'none'}").`
        : `No HTTPS endpoint context provided for HTTP ${status} redirect (Location: "${trimmedLocation || 'none'}").`)
      : (targetProtocol === 'https:'
        ? `No HTTPS-to-HTTP downgrade redirect detected (HTTP ${status ?? 'none'}).`
        : 'No redirect response or HTTPS endpoint context found.'),
    remediation: null,
    evidence: {
      sourceProtocol: targetProtocol || null,
      status: status ?? null,
      location: trimmedLocation || null
    }
  };
}

function evaluateBrowserOriginBlockedAdvisory({
  origin,
  noOriginStatus,
  originStatus
}) {
  const effectiveOrigin = origin || 'https://claude.ai';
  if (!ADVISORY_ALLOWED_NO_ORIGIN_STATUSES.has(noOriginStatus)) {
    return {
      id: 'BROWSER_ORIGIN_BLOCKED',
      title: 'Browser Origin rejected with HTTP 403',
      status: 'SKIP',
      severity: 'warning',
      detail: `No-Origin baseline status is ${noOriginStatus ?? 'none'} (expected 200/204/401 for comparison); browser Origin check skipped.`,
      remediation: null,
      evidence: { origin: effectiveOrigin, noOriginStatus: noOriginStatus ?? null, originStatus: originStatus ?? null }
    };
  }

  if (originStatus === null || originStatus === undefined) {
    return {
      id: 'BROWSER_ORIGIN_BLOCKED',
      title: 'Browser Origin rejected with HTTP 403',
      status: 'SKIP',
      severity: 'warning',
      detail: `No browser-Origin response block or originStatus provided (no-Origin baseline: HTTP ${noOriginStatus}).`,
      remediation: null,
      evidence: { origin: effectiveOrigin, noOriginStatus, originStatus: null }
    };
  }

  if (originStatus === 403) {
    return {
      id: 'BROWSER_ORIGIN_BLOCKED',
      title: 'Browser Origin rejected with HTTP 403',
      status: 'FAIL',
      severity: 'warning',
      detail: `No-Origin request returned HTTP ${noOriginStatus}, while browser Origin "${effectiveOrigin}" was blocked with HTTP 403. Strict CORS/Origin allowlists can lock out web-based MCP clients.`,
      remediation: `Allow "${effectiveOrigin}" (and "https://chatgpt.com" / "https://claude.ai" for web clients) in your CORS/Origin allowlist middleware (Access-Control-Allow-Origin, Vary: Origin) instead of returning HTTP 403.`,
      evidence: { origin: effectiveOrigin, noOriginStatus, originStatus }
    };
  }

  return {
    id: 'BROWSER_ORIGIN_BLOCKED',
    title: 'Browser Origin rejected with HTTP 403',
    status: 'PASS',
    severity: 'warning',
    detail: `Browser Origin "${effectiveOrigin}" returned HTTP ${originStatus} (no-Origin baseline: HTTP ${noOriginStatus}).`,
    remediation: null,
    evidence: { origin: effectiveOrigin, noOriginStatus, originStatus }
  };
}

function extractOriginComparisonFromBlocks(blocks) {
  let originBlock = null;
  let detectedOrigin = '';
  const noOriginCandidates = [];

  for (const b of blocks) {
    const label = String(b.label || '');
    const explicitlyNoOrigin = /\b(?:no|without|w\/o)[-\s]+origin\b/i.test(label);
    const labelOriginMatch = !explicitlyNoOrigin ? label.match(/origin\s*[:=]\s*(https?:\/\/[^\s),;]+)/i) : null;
    const isBrowserOriginLabel = !explicitlyNoOrigin && (Boolean(labelOriginMatch) || /\b(?:with|browser)[-\s]+origin\b/i.test(label));
    const hasRequestOrigin = Boolean(b.requestOrigin);
    const isOptions = /\boptions\b/i.test(label);
    const isRedirect = ADVISORY_REDIRECT_STATUSES.has(b.status) || /\/mcp\/|trailing/i.test(label);

    if (hasRequestOrigin || isBrowserOriginLabel) {
      if (!isOptions && !originBlock) {
        originBlock = b;
        detectedOrigin = b.requestOrigin || (labelOriginMatch ? labelOriginMatch[1].trim() : 'https://claude.ai');
      } else if (!originBlock && isOptions && b.status === 403) {
        // Keep searching for POST block; do not treat OPTIONS block as no-Origin baseline
      }
      continue;
    }

    if (!isOptions && !isRedirect && b.status !== null) {
      noOriginCandidates.push({ block: b, explicitlyNoOrigin });
    }
  }

  const preferredNoOrigin = noOriginCandidates.find((c) => c.explicitlyNoOrigin)
    || noOriginCandidates.find((c) => ADVISORY_ALLOWED_NO_ORIGIN_STATUSES.has(c.block.status))
    || noOriginCandidates[0]
    || null;

  return {
    origin: detectedOrigin || 'https://claude.ai',
    noOriginStatus: preferredNoOrigin ? preferredNoOrigin.block.status : null,
    originStatus: originBlock ? originBlock.status : null
  };
}

const HEADER_SSRF_LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

function isHeaderSsrfLoopbackHost(host) {
  const lower = String(host || '').trim().toLowerCase().replace(/\.+$/, '');
  return HEADER_SSRF_LOOPBACK_HOSTS.has(lower) || lower.endsWith('.localhost');
}

function extractSsrfUrlHost(rawUrl, baseUrl = null) {
  const s = String(rawUrl || '').trim();
  if (!s) return null;
  const resolveHost = (candidate, base) => {
    try {
      const u = base ? new URL(candidate, base) : new URL(candidate);
      if (u.protocol !== 'http:' && u.protocol !== 'https:' && u.protocol !== 'ws:' && u.protocol !== 'wss:') {
        return null;
      }
      return { url: u.toString(), host: u.hostname, protocol: u.protocol };
    } catch {
      return null;
    }
  };
  const direct = resolveHost(s, baseUrl);
  if (direct) return direct;
  if (!baseUrl && s.startsWith('//')) {
    const schemeRel = resolveHost(s, 'https://placeholder.invalid');
    if (schemeRel) {
      return { url: `https:${s}`, host: schemeRel.host, protocol: schemeRel.protocol };
    }
  }
  // WHATWG URL rejects IPv6 zone IDs (e.g. http://[fe80::1%eth0]/mcp).
  const zoneMatch = s.match(/^(https?|wss?):\/\/(\[[0-9a-f:.]+%(?:25)?[a-z0-9_.-]+\])(?::\d+)?(?:[/?#]|$)/i);
  if (zoneMatch) {
    return { url: s, host: zoneMatch[2], protocol: `${zoneMatch[1].toLowerCase()}:` };
  }
  // Scheme-relative URL with IPv6 zone ID (e.g. //[fe80::1%eth0]/mcp).
  const relZoneMatch = s.match(/^\/\/(\[[0-9a-f:.]+%(?:25)?[a-z0-9_.-]+\])(?::\d+)?(?:[/?#]|$)/i);
  if (relZoneMatch) {
    return { url: `https:${s}`, host: relZoneMatch[1], protocol: 'https:' };
  }
  return null;
}

function classifySsrfCategory(reason) {
  const r = String(reason || '');
  if (r === 'link_local_or_imds') return 'imds-link-local';
  if (r === 'cloud_metadata_host') return 'cloud-metadata-host';
  if (r === 'rfc1918_private') return 'rfc1918-private';
  if (r === 'cgnat_rfc6598') return 'cgnat-rfc6598';
  if (r.startsWith('ipv4_mapped_')) return 'ipv4-mapped-ipv6';
  if (r.startsWith('nat64_')) return 'nat64-rfc6052';
  if (r === 'ipv6_ula') return 'ipv6-ula';
  if (r === 'ipv6_link_local') return 'ipv6-link-local';
  if (r === 'unspecified_ipv4' || r === 'unspecified_ipv6') return 'unspecified';
  if (r === 'loopback_ipv4' || r === 'loopback_ipv6' || r === 'loopback_hostname') return 'loopback-bypass';
  if (r === 'malformed_ipv6') return 'malformed-ipv6';
  return r.replace(/_/g, '-') || 'ssrf-blocked';
}

function evaluateSsrfMetadataTargetAdvisory({
  rmUrls = [],
  prmResource = null,
  prmUrl = null,
  prmAuthorizationServers = [],
  prmResourceDocumentation = null,
  redirectLocations = [],
  targetUrl = null,
  baseUrl = null,
  extraSurfaces = []
} = {}) {
  const findings = [];
  const seenKeys = new Set();
  let inspectedCount = 0;

  const inspectSurface = (surface, rawCandidate, resolveBase = null) => {
    if (typeof rawCandidate !== 'string') return;
    const trimmed = rawCandidate.trim();
    if (!trimmed) return;
    const parsed = extractSsrfUrlHost(trimmed, resolveBase);
    if (!parsed) return;
    inspectedCount += 1;
    if (isHeaderSsrfLoopbackHost(parsed.host)) return;
    const ssrf = classifyBlockedSsrfHost(parsed.host);
    if (!ssrf.blocked) return;
    const key = `${surface}|${trimmed}`;
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    findings.push({
      surface,
      url: trimmed,
      host: parsed.host,
      category: classifySsrfCategory(ssrf.reason),
      reason: ssrf.reason
    });
  };

  for (const rm of rmUrls) {
    inspectSurface('WWW-Authenticate.resource_metadata', rm, baseUrl);
  }
  if (prmResource) {
    inspectSurface('PRM.resource', prmResource, null);
  }
  if (prmUrl) {
    inspectSurface('PRM.url', prmUrl, null);
  }
  if (Array.isArray(prmAuthorizationServers)) {
    for (let i = 0; i < prmAuthorizationServers.length; i += 1) {
      inspectSurface(`PRM.authorization_servers[${i}]`, prmAuthorizationServers[i], null);
    }
  }
  if (prmResourceDocumentation) {
    inspectSurface('PRM.resource_documentation', prmResourceDocumentation, null);
  }
  for (const loc of redirectLocations) {
    inspectSurface('Location', loc, baseUrl);
  }
  if (targetUrl) {
    inspectSurface('targetUrl', targetUrl, null);
  }
  if (Array.isArray(extraSurfaces)) {
    for (const entry of extraSurfaces) {
      if (entry && typeof entry.surface === 'string' && typeof entry.url === 'string') {
        inspectSurface(entry.surface, entry.url, null);
      }
    }
  }

  if (inspectedCount === 0) {
    return {
      id: 'SSRF_METADATA_TARGET',
      title: 'Metadata/discovery URL points to blocked SSRF target',
      status: 'SKIP',
      severity: 'warning',
      detail: 'No OAuth metadata, discovery, PRM, redirect Location, or target URLs present to inspect.',
      findings: [],
      remediation: null,
      evidence: { inspectedCount: 0, blockedTargets: [] }
    };
  }

  if (findings.length > 0) {
    const summaryList = findings
      .map((f) => `${f.surface} -> "${f.url}" (${f.category}: ${f.reason})`)
      .join('; ');
    return {
      id: 'SSRF_METADATA_TARGET',
      title: 'Metadata/discovery URL points to blocked SSRF target',
      status: 'FAIL',
      severity: 'warning',
      detail: `Blocked SSRF target(s) detected in server metadata/discovery/redirect URLs: ${summaryList}.`,
      findings,
      remediation: 'Publish only public HTTPS (or explicit dev loopback: localhost, 127.0.0.1, [::1]) URLs in WWW-Authenticate resource_metadata, PRM resource, PRM authorization_servers[], and redirect Location headers; never point clients or probes at IMDS (169.254.0.0/16), cloud metadata hostnames (metadata.google.internal, metadata.goog, instance-data), RFC 1918 private IPs, CGNAT (100.64.0.0/10), IPv4-mapped IPv6 (::ffff:0:0/96), NAT64 (64:ff9b::/96), IPv6 ULA (fc00::/7), or IPv6 link-local (fe80::/10).',
      evidence: { inspectedCount, blockedTargets: findings }
    };
  }

  return {
    id: 'SSRF_METADATA_TARGET',
    title: 'Metadata/discovery URL points to blocked SSRF target',
    status: 'PASS',
    severity: 'warning',
    detail: `Inspected ${inspectedCount} URL surface(s); no blocked SSRF/IMDS/private targets detected.`,
    findings: [],
    remediation: null,
    evidence: { inspectedCount, blockedTargets: [] }
  };
}

function evaluateToolsAndConfigSsrfAdvisory({ tools = [], mcpConfigObj = null } = {}) {
  const ssrfSurfaces = [];
  const seenKeys = new Set();

  const normalizeCandidateUrl = (raw) => {
    const u = String(raw || '').trim();
    if (!u) return '';
    if (/^(?:https?|wss?):\/\//i.test(u) || u.startsWith('//')) return u;
    if (u.includes(':') && !u.startsWith('[')) return `http://[${u}]`;
    return `http://${u}`;
  };

  const pushSurface = (surface, rawUrl) => {
    const normalized = normalizeCandidateUrl(rawUrl);
    if (!normalized) return;
    const key = `${surface}|${normalized}`;
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    ssrfSurfaces.push({ surface, url: normalized });
  };

  if (mcpConfigObj && typeof mcpConfigObj === 'object') {
    const serverContainers = [
      ['mcpServers', mcpConfigObj.mcpServers],
      ['servers', mcpConfigObj.servers]
    ];
    for (const [rootKey, map] of serverContainers) {
      if (!map || typeof map !== 'object') continue;
      for (const [slug, srv] of Object.entries(map).slice(0, 50)) {
        if (!srv || typeof srv !== 'object') continue;
        for (const field of ['url', 'serverUrl', 'endpoint']) {
          const val = srv[field];
          if (typeof val !== 'string' || !val.trim()) continue;
          const candidates = extractSsrfCandidatesFromText(val.trim(), { structured: true });
          for (const cand of candidates) {
            pushSurface(`${rootKey}.${slug}.${field}`, cand.url);
          }
        }
      }
    }
  }

  for (let idx = 0; idx < Math.min(tools.length, 200); idx += 1) {
    const tool = tools[idx];
    if (!tool || typeof tool !== 'object') continue;
    const name = String(tool.name || `tool_${idx}`).slice(0, 80);
    if (typeof tool.description === 'string' && tool.description.trim()) {
      const descCands = extractSsrfCandidatesFromText(tool.description, { structured: false });
      for (const cand of descCands) {
        pushSurface(`tool:${name}.description`, cand.url);
      }
    }
    if (tool.inputSchema && typeof tool.inputSchema === 'object') {
      const schemaStrings = [];
      collectSchemaSsrfStrings(tool.inputSchema, `tool:${name}.inputSchema`, schemaStrings);
      for (const entry of schemaStrings) {
        const schemaCands = extractSsrfCandidatesFromText(entry.value, { structured: entry.structured });
        for (const cand of schemaCands) {
          pushSurface(entry.path, cand.url);
        }
      }
    }
  }

  return evaluateSsrfMetadataTargetAdvisory({ extraSurfaces: ssrfSurfaces });
}

function normalizeSsrfCandidateUrl(raw) {
  const u = String(raw || '').trim();
  if (!u) return '';
  if (/^(?:https?|wss?):\/\//i.test(u) || u.startsWith('//')) return u;
  const colonCount = (u.match(/:/g) || []).length;
  if (colonCount >= 2 && !u.startsWith('[') && /^[0-9a-f:.]+(?:%(?:25)?[a-z0-9_.-]+)?$/i.test(u)) {
    return `http://[${u}]`;
  }
  return `http://${u}`;
}

function buildSsrfAdvisoryBundle(ssrfMetadataCheck) {
  const advisoryChecks = [ssrfMetadataCheck];
  const advisoryWarnings = advisoryChecks.filter((c) => c.status === 'FAIL');
  const advisorySummary = {
    total: advisoryChecks.length,
    passed: advisoryChecks.filter((c) => c.status === 'PASS').length,
    failed: advisoryChecks.filter((c) => c.status === 'FAIL').length,
    skipped: advisoryChecks.filter((c) => c.status === 'SKIP').length,
    warnings: advisoryWarnings.length,
    ssrfStatus: ssrfMetadataCheck.status,
    inspectedCount: ssrfMetadataCheck.evidence.inspectedCount,
    blockedCount: ssrfMetadataCheck.findings.length
  };
  return { advisoryChecks, advisorySummary, advisoryWarnings };
}

function evaluateOpenApiSsrfAdvisory({ openapiRaw = '', legacyLink = '' } = {}) {
  const ssrfSurfaces = [];
  const seenKeys = new Set();

  const pushSurface = (surface, rawUrl) => {
    const normalized = normalizeSsrfCandidateUrl(rawUrl);
    if (!normalized) return;
    const key = `${surface}|${normalized}`;
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    ssrfSurfaces.push({ surface, url: normalized });
  };

  const inspectStructuredValue = (surface, val) => {
    if (typeof val !== 'string') return;
    const trimmed = val.trim();
    if (!trimmed) return;
    const candidates = extractSsrfCandidatesFromText(trimmed, { structured: true });
    for (const cand of candidates) {
      pushSurface(surface, cand.url);
    }
  };

  const resolveLocalRef = (rootSpec, node, depth = 0, seen = new Set()) => {
    if (!node || typeof node !== 'object' || depth > 6) return node;
    if (typeof node.$ref !== 'string' || !node.$ref.startsWith('#/')) return node;
    const ref = node.$ref;
    if (seen.has(ref)) return node;
    const parts = ref.slice(2).split('/').map((p) => p.replace(/~1/g, '/').replace(/~0/g, '~'));
    let cur = rootSpec;
    for (const part of parts) {
      if (!cur || typeof cur !== 'object' || !Object.prototype.hasOwnProperty.call(cur, part)) return node;
      cur = cur[part];
    }
    const nextSeen = new Set(seen);
    nextSeen.add(ref);
    const resolved = resolveLocalRef(rootSpec, cur, depth + 1, nextSeen);
    const { $ref: _ignored, ...siblings } = node;
    return Object.keys(siblings).length && resolved && typeof resolved === 'object'
      ? { ...resolved, ...siblings }
      : resolved;
  };

  const inspectServerList = (servers, basePath) => {
    if (!Array.isArray(servers)) return;
    for (let i = 0; i < Math.min(servers.length, 50); i += 1) {
      const srv = servers[i];
      if (!srv || typeof srv !== 'object') continue;
      if (typeof srv.url !== 'string' || !srv.url.trim()) continue;
      const surface = `${basePath}[${i}].url`;
      inspectStructuredValue(surface, srv.url);
      if (srv.variables && typeof srv.variables === 'object' && !Array.isArray(srv.variables)) {
        let expanded = srv.url;
        let substituted = false;
        for (const [varName, varDef] of Object.entries(srv.variables).slice(0, 20)) {
          if (varDef && typeof varDef === 'object' && typeof varDef.default === 'string' && expanded.includes(`{${varName}}`)) {
            expanded = expanded.replaceAll(`{${varName}}`, varDef.default);
            substituted = true;
          }
        }
        if (substituted && expanded !== srv.url) {
          inspectStructuredValue(surface, expanded);
        }
      }
    }
  };

  const parsed = parseSpec(openapiRaw);
  const spec = parsed.ok && parsed.spec && typeof parsed.spec === 'object' ? parsed.spec : null;

  if (spec) {
    inspectServerList(spec.servers, 'servers');

    if (spec.externalDocs && typeof spec.externalDocs === 'object') {
      inspectStructuredValue('externalDocs.url', spec.externalDocs.url);
    }

    const OPENAPI_METHODS = ['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace'];
    if (spec.paths && typeof spec.paths === 'object') {
      for (const [pathKey, rawPathItem] of Object.entries(spec.paths).slice(0, 200)) {
        const pathItem = resolveLocalRef(spec, rawPathItem);
        if (!pathItem || typeof pathItem !== 'object') continue;
        inspectServerList(pathItem.servers, `paths.${pathKey}.servers`);
        if (pathItem.externalDocs && typeof pathItem.externalDocs === 'object') {
          inspectStructuredValue(`paths.${pathKey}.externalDocs.url`, pathItem.externalDocs.url);
        }
        for (const method of OPENAPI_METHODS) {
          const op = pathItem[method];
          if (!op || typeof op !== 'object') continue;
          inspectServerList(op.servers, `paths.${pathKey}.${method}.servers`);
          if (op.externalDocs && typeof op.externalDocs === 'object') {
            inspectStructuredValue(`paths.${pathKey}.${method}.externalDocs.url`, op.externalDocs.url);
          }
        }
      }
    }

    const schemes = spec.components && typeof spec.components === 'object' && spec.components.securitySchemes;
    if (schemes && typeof schemes === 'object') {
      for (const [schemeName, rawScheme] of Object.entries(schemes).slice(0, 50)) {
        const scheme = resolveLocalRef(spec, rawScheme);
        if (!scheme || typeof scheme !== 'object') continue;
        const base = `components.securitySchemes.${schemeName}`;
        if (typeof scheme.openIdConnectUrl === 'string') {
          inspectStructuredValue(`${base}.openIdConnectUrl`, scheme.openIdConnectUrl);
        }
        if (scheme.flows && typeof scheme.flows === 'object') {
          for (const [flowName, flowObj] of Object.entries(scheme.flows).slice(0, 10)) {
            if (!flowObj || typeof flowObj !== 'object') continue;
            for (const field of ['authorizationUrl', 'tokenUrl', 'refreshUrl']) {
              if (typeof flowObj[field] === 'string') {
                inspectStructuredValue(`${base}.flows.${flowName}.${field}`, flowObj[field]);
              }
            }
          }
        }
      }
    }
  }

  if (typeof legacyLink === 'string' && legacyLink.trim()) {
    inspectStructuredValue('legacyLink', legacyLink.trim().slice(0, 2048));
  }

  return buildSsrfAdvisoryBundle(evaluateSsrfMetadataTargetAdvisory({ extraSurfaces: ssrfSurfaces }));
}

function evaluateMigrationPlanSsrfAdvisory(args = {}) {
  const ssrfSurfaces = [];
  const seenKeys = new Set();

  const pushSurface = (surface, rawUrl) => {
    const normalized = normalizeSsrfCandidateUrl(rawUrl);
    if (!normalized) return;
    const key = `${surface}|${normalized}`;
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    ssrfSurfaces.push({ surface, url: normalized });
  };

  if (args && typeof args === 'object') {
    for (const [key, val] of Object.entries(args).slice(0, 20)) {
      if (typeof val !== 'string') continue;
      const clipped = val.trim().slice(0, 2048);
      if (!clipped) continue;
      const isUrlField = key !== 'assistantName' && /(?:url|uri|link|endpoint|host|server|target|origin|redirect)/i.test(key);
      const candidates = extractSsrfCandidatesFromText(clipped, { structured: isUrlField });
      for (const cand of candidates) {
        pushSurface(key, cand.url);
      }
    }
  }

  return buildSsrfAdvisoryBundle(evaluateSsrfMetadataTargetAdvisory({ extraSurfaces: ssrfSurfaces }));
}

function auditMcpHttpHeaders({
  raw_headers,
  prm_json,
  targetUrl,
  target_url,
  origin,
  originStatus,
  origin_status,
  noOriginStatus,
  no_origin_status
}) {
  if (typeof raw_headers !== 'string' || !raw_headers.trim()) {
    throw new Error('raw_headers is required and must be a non-empty string.');
  }
  if (raw_headers.length > 40000) {
    throw new Error('raw_headers exceeds maximum length of 40000 characters.');
  }
  if (prm_json !== undefined && typeof prm_json !== 'string') {
    throw new Error('prm_json must be a string when provided.');
  }
  if (typeof prm_json === 'string' && prm_json.length > 20000) {
    throw new Error('prm_json exceeds maximum length of 20000 characters.');
  }

  const blocks = parseCurlHeaderBlocksServer(raw_headers);
  const checks = [];

  const collectHeaderValues = (name) => {
    const vals = [];
    for (const b of blocks) {
      if (b.headers[name]) vals.push(b.headers[name]);
    }
    return vals;
  };

  // Check 1: 401 + WWW-Authenticate: Bearer resource_metadata="..."
  const block401 = blocks.find((b) => b.status === 401) || null;
  const wwwAuthVal = block401
    ? (block401.headers['www-authenticate'] || '')
    : (collectHeaderValues('www-authenticate')[0] || '');
  const hasCommaBug = /\bBearer\s*,/i.test(wwwAuthVal);
  const rmMatch = wwwAuthVal.match(/resource_metadata\s*=\s*"([^"]+)"/i);
  const rmUnquoted = !rmMatch && /resource_metadata\s*=\s*([^\s,;]+)/i.test(wwwAuthVal);
  const rmUrl = rmMatch ? rmMatch[1].trim() : '';
  const c1Pass = Boolean(
    block401 &&
    wwwAuthVal &&
    !hasCommaBug &&
    /^Bearer\s+/i.test(wwwAuthVal.trim()) &&
    rmMatch &&
    isHttpsUrlLiteral(rmUrl)
  );
  let c1Detail = '';
  if (c1Pass) {
    c1Detail = `HTTP 401 includes valid Bearer challenge with quoted HTTPS resource_metadata="${rmUrl}".`;
  } else if (!block401) {
    c1Detail = blocks.length === 0 ? 'No HTTP response block pasted.' : 'No HTTP 401 Unauthorized response block detected.';
  } else if (!wwwAuthVal) {
    c1Detail = 'HTTP 401 found, but WWW-Authenticate header is missing.';
  } else if (hasCommaBug) {
    c1Detail = `Comma bug detected ("Bearer,"): RFC 6750/9728 forbids a comma directly after Bearer scheme. Found: ${wwwAuthVal}`;
  } else if (rmUnquoted) {
    c1Detail = `resource_metadata parameter must be double-quoted. Found: ${wwwAuthVal}`;
  } else if (!rmMatch) {
    c1Detail = `Missing resource_metadata="https://..." parameter in WWW-Authenticate. Found: ${wwwAuthVal}`;
  } else {
    c1Detail = `resource_metadata URL must use HTTPS. Found: ${rmUrl}`;
  }
  checks.push({
    id: 'rfc9728_401_www_auth',
    title: '1. HTTP 401 & WWW-Authenticate Bearer Syntax',
    passed: c1Pass,
    status: c1Pass ? 'pass' : 'fail',
    detail: c1Detail,
    fixHint: 'Return WWW-Authenticate: Bearer resource_metadata="https://your-host/.well-known/oauth-protected-resource" (no comma after Bearer).'
  });

  // Check 2: Access-Control-Expose-Headers includes Mcp-Session-Id
  const exposeList = splitHeaderListServer(collectHeaderValues('access-control-expose-headers'));
  const c2Pass = exposeList.includes('mcp-session-id');
  checks.push({
    id: 'cors_expose_session_id',
    title: '2. Access-Control-Expose-Headers (Mcp-Session-Id)',
    passed: c2Pass,
    status: c2Pass ? 'pass' : 'fail',
    detail: c2Pass
      ? `Exposes Mcp-Session-Id (${exposeList.join(', ')}).`
      : (exposeList.length > 0
          ? `Missing Mcp-Session-Id. Observed: ${exposeList.join(', ')}${exposeList.includes('*') ? ' (wildcard * does not expose custom headers with credentials).' : '.'}`
          : 'Access-Control-Expose-Headers header missing from pasted responses.'),
    fixHint: 'Set Access-Control-Expose-Headers: Mcp-Session-Id, WWW-Authenticate, MCP-Protocol-Version on /mcp responses.'
  });

  // Check 3: Access-Control-Allow-Headers includes Mcp-Session-Id, Authorization, Content-Type
  const allowList = splitHeaderListServer(collectHeaderValues('access-control-allow-headers'));
  const requiredAllow = ['mcp-session-id', 'authorization', 'content-type'];
  const missingAllow = requiredAllow.filter((h) => !allowList.includes(h));
  const c3Pass = missingAllow.length === 0;
  checks.push({
    id: 'cors_allow_headers',
    title: '3. Access-Control-Allow-Headers Required Set',
    passed: c3Pass,
    status: c3Pass ? 'pass' : 'fail',
    detail: c3Pass
      ? `Includes Mcp-Session-Id, Authorization, and Content-Type (${allowList.join(', ')}).`
      : (allowList.length > 0
          ? `Missing required header(s): ${missingAllow.join(', ')}. Observed: ${allowList.join(', ')}.`
          : 'Access-Control-Allow-Headers header missing from pasted responses.'),
    fixHint: 'Set Access-Control-Allow-Headers: Content-Type, Authorization, Mcp-Session-Id, MCP-Protocol-Version.'
  });

  // Check 4: OPTIONS preflight returns 204/200 (not 401/405)
  const optBlock = blocks.find((b) =>
    /options/i.test(b.label) || b.status === 204 || b.status === 405 || b.headers['access-control-allow-methods']
  ) || null;
  const c4Pass = Boolean(optBlock && (optBlock.status === 204 || optBlock.status === 200));
  checks.push({
    id: 'options_preflight',
    title: '4. OPTIONS Preflight Returns 204 / 200',
    passed: c4Pass,
    status: c4Pass ? 'pass' : 'fail',
    detail: c4Pass
      ? `Preflight returned HTTP ${optBlock.status}${optBlock.statusText ? ` ${optBlock.statusText}` : ''}.`
      : (optBlock
          ? `Preflight returned HTTP ${optBlock.status}${optBlock.statusText ? ` ${optBlock.statusText}` : ''} — browsers reject non-2xx preflight (e.g. 401/405).`
          : 'No OPTIONS preflight response block found (include an # OPTIONS /mcp block).'),
    fixHint: 'Handle OPTIONS /mcp before auth middleware and respond HTTP 204 with CORS allow/expose headers.'
  });

  // Check 5: Trailing-slash /mcp/ returns 308 Permanent Redirect
  const slashBlock = blocks.find((b) =>
    /\/mcp\/|trailing/i.test(b.label) || b.status === 308 || b.status === 307 || b.status === 301 || b.status === 302
  ) || null;
  const c5Pass = Boolean(slashBlock && slashBlock.status === 308);
  checks.push({
    id: 'trailing_slash_308',
    title: '5. Trailing-Slash /mcp/ Returns HTTP 308',
    passed: c5Pass,
    status: c5Pass ? 'pass' : 'fail',
    detail: c5Pass
      ? `Trailing-slash redirect returned HTTP 308${slashBlock.headers.location ? ` -> ${slashBlock.headers.location}` : ''} (preserves POST method and body).`
      : (slashBlock
          ? `Trailing-slash returned HTTP ${slashBlock.status}${slashBlock.statusText ? ` ${slashBlock.statusText}` : ''} (use 308, not 307/301/401, to avoid splitting identity or dropping POST body).`
          : 'No trailing-slash /mcp/ redirect block found (include a # POST /mcp/ block).'),
    fixHint: 'Redirect /mcp/ to /mcp with HTTP 308 Permanent Redirect so clients keep POST method and canonical origin.'
  });

  // Check 6: PRM JSON valid & HTTPS
  let prmSource = typeof prm_json === 'string' ? prm_json.trim() : '';
  if (!prmSource) {
    for (const b of blocks) {
      const candidateBody = b.bodyLines.join('\n').trim();
      if (candidateBody && candidateBody.charAt(0) === '{') {
        prmSource = candidateBody;
        break;
      }
    }
  }
  let parsedPrm = null;
  let c6Pass = false;
  let c6Detail = '';
  if (!prmSource) {
    c6Detail = 'No PRM JSON body provided. Paste /.well-known/oauth-protected-resource JSON.';
  } else {
    try {
      parsedPrm = JSON.parse(prmSource);
      const issues6 = [];
      if (!parsedPrm || typeof parsedPrm !== 'object' || Array.isArray(parsedPrm)) {
        issues6.push('root must be a JSON object');
      } else {
        if (!parsedPrm.resource || typeof parsedPrm.resource !== 'string' || !isHttpsUrlLiteral(parsedPrm.resource)) {
          issues6.push('resource must be a valid https:// URL');
        }
        if (!Array.isArray(parsedPrm.authorization_servers) || parsedPrm.authorization_servers.length === 0) {
          issues6.push('authorization_servers must be a non-empty array');
        } else {
          const badAuth = parsedPrm.authorization_servers.filter((s) => typeof s !== 'string' || !isHttpsUrlLiteral(s));
          if (badAuth.length > 0) issues6.push('all authorization_servers must use https://');
        }
        if (!Array.isArray(parsedPrm.bearer_methods_supported) || !parsedPrm.bearer_methods_supported.includes('header')) {
          issues6.push('bearer_methods_supported must include "header"');
        }
      }
      c6Pass = issues6.length === 0;
      c6Detail = c6Pass
        ? `Valid RFC 9728 PRM JSON for ${parsedPrm.resource} (${parsedPrm.authorization_servers.length} HTTPS auth server(s), header bearer supported).`
        : `Invalid PRM JSON: ${issues6.join('; ')}.`;
    } catch (err6) {
      c6Detail = `Malformed PRM JSON: ${err6.message}`;
    }
  }
  checks.push({
    id: 'prm_json_valid_https',
    title: '6. PRM JSON Metadata Valid & HTTPS',
    passed: c6Pass,
    status: c6Pass ? 'pass' : 'fail',
    detail: c6Detail,
    fixHint: 'Serve JSON at /.well-known/oauth-protected-resource with HTTPS resource, HTTPS authorization_servers[], and bearer_methods_supported: ["header"].'
  });

  // Check 7: Cache-Control & security headers
  const hasNosniff = collectHeaderValues('x-content-type-options').some((v) => /nosniff/i.test(v));
  const hasHsts = collectHeaderValues('strict-transport-security').some((v) => /max-age=\d+/i.test(v));
  const hasCacheCtrl = collectHeaderValues('cache-control').length > 0;
  const hasSecHeader = hasNosniff || hasHsts;
  const c7Pass = hasSecHeader && hasCacheCtrl;
  const c7Missing = [];
  if (!hasSecHeader) c7Missing.push('X-Content-Type-Options: nosniff or Strict-Transport-Security');
  if (!hasCacheCtrl) c7Missing.push('Cache-Control');
  checks.push({
    id: 'security_cache_headers',
    title: '7. Cache-Control & Security Headers',
    passed: c7Pass,
    status: c7Pass ? 'pass' : 'fail',
    detail: c7Pass
      ? `Detected ${[hasNosniff ? 'x-content-type-options: nosniff' : '', hasHsts ? 'strict-transport-security' : '', hasCacheCtrl ? 'cache-control' : ''].filter(Boolean).join(', ')}.`
      : `Missing: ${c7Missing.join(' and ')}.`,
    fixHint: 'Add Cache-Control: no-store, X-Content-Type-Options: nosniff, and Strict-Transport-Security: max-age=31536000; includeSubDomains.'
  });

  const passedCount = checks.filter((c) => c.passed).length;
  const failedCount = checks.length - passedCount;
  const recommended_fixes = checks
    .filter((c) => !c.passed)
    .map((c) => ({ id: c.id, title: c.title, fix: c.fixHint }));
  const detectedResourceUrl = (parsedPrm && typeof parsedPrm.resource === 'string' && isHttpsUrlLiteral(parsedPrm.resource))
    ? parsedPrm.resource
    : (rmUrl && isHttpsUrlLiteral(rmUrl) ? rmUrl.replace(/\/\.well-known\/oauth-protected-resource\/?$/i, '/mcp') : 'https://your-mcp-server.example.com/mcp');
  const detectedAuthServer = (parsedPrm && Array.isArray(parsedPrm.authorization_servers) && parsedPrm.authorization_servers[0])
    ? parsedPrm.authorization_servers[0]
    : 'https://auth.example.com';

  // Additive advisory checks (parity with mcp-rfc9728-probe 57e4675; do not alter core 7-check score)
  const redirectBlocks = blocks.filter((b) => ADVISORY_REDIRECT_STATUSES.has(b.status));
  const downgradeBlock = redirectBlocks.find((b) => {
    const loc = String(b.headers.location || '').trim();
    return /^http:\/\//i.test(loc) && !/^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:|\/|$)/i.test(loc);
  }) || slashBlock || redirectBlocks[0] || null;
  const rawTargetUrl = String(targetUrl ?? target_url ?? '').trim();
  const labelUrlMatch = String(downgradeBlock?.label || '').match(/https?:\/\/[^\s),;]+/i);
  let targetProtocol = null;
  let resolvedTrailingUrl = null;
  let resolvedCanonicalUrl = null;
  if (rawTargetUrl) {
    try {
      const parsedTarget = new URL(rawTargetUrl);
      targetProtocol = parsedTarget.protocol;
      resolvedTrailingUrl = rawTargetUrl;
      resolvedCanonicalUrl = parsedTarget.origin + parsedTarget.pathname.replace(/\/+$/, '');
    } catch {
      targetProtocol = null;
    }
  } else if (labelUrlMatch) {
    try {
      const parsedLabelUrl = new URL(labelUrlMatch[0]);
      targetProtocol = parsedLabelUrl.protocol;
      resolvedTrailingUrl = labelUrlMatch[0];
      resolvedCanonicalUrl = parsedLabelUrl.origin + parsedLabelUrl.pathname.replace(/\/+$/, '');
    } catch {
      targetProtocol = null;
    }
  }
  if (!targetProtocol) {
    const hasHttpsContext = Boolean(
      (parsedPrm && typeof parsedPrm.resource === 'string' && isHttpsUrlLiteral(parsedPrm.resource))
      || (rmUrl && isHttpsUrlLiteral(rmUrl))
      || hasHsts
      || collectHeaderValues('x-forwarded-proto').some((v) => /https/i.test(v))
      || /^HTTP\/[23](?:\.\d)?$/i.test(String(downgradeBlock?.httpVersion || ''))
    );
    if (hasHttpsContext) targetProtocol = 'https:';
  }
  if (!resolvedTrailingUrl && detectedResourceUrl !== 'https://your-mcp-server.example.com/mcp') {
    resolvedCanonicalUrl = detectedResourceUrl.replace(/\/+$/, '');
    resolvedTrailingUrl = `${resolvedCanonicalUrl}/`;
  }

  const httpsDowngradeCheck = evaluateHttpsDowngradeRedirectAdvisory({
    targetProtocol,
    status: downgradeBlock ? downgradeBlock.status : null,
    location: downgradeBlock ? (downgradeBlock.headers.location || '') : '',
    trailingSlashUrl: resolvedTrailingUrl,
    canonicalUrl: resolvedCanonicalUrl
  });

  const originComparison = extractOriginComparisonFromBlocks(blocks);
  const effectiveOrigin = (typeof origin === 'string' && origin.trim()) ? origin.trim() : originComparison.origin;
  const effectiveOriginStatus = parseOptionalHttpStatus(originStatus ?? origin_status) ?? originComparison.originStatus;
  const effectiveNoOriginStatus = parseOptionalHttpStatus(noOriginStatus ?? no_origin_status) ?? originComparison.noOriginStatus;
  const browserOriginCheck = evaluateBrowserOriginBlockedAdvisory({
    origin: effectiveOrigin,
    noOriginStatus: effectiveNoOriginStatus,
    originStatus: effectiveOriginStatus
  });

  const rmUrlsForSsrf = [];
  if (rmUrl) rmUrlsForSsrf.push(rmUrl);
  for (const val of collectHeaderValues('www-authenticate')) {
    const qm = val.match(/resource_metadata\s*=\s*"([^"]+)"/i);
    if (qm && qm[1].trim()) rmUrlsForSsrf.push(qm[1].trim());
    const uqm = !qm && val.match(/resource_metadata\s*=\s*([^\s,;]+)/i);
    if (uqm && uqm[1].trim()) rmUrlsForSsrf.push(uqm[1].trim());
  }
  const redirectLocationsForSsrf = blocks
    .map((b) => String(b.headers.location || '').trim())
    .filter(Boolean);
  const ssrfMetadataCheck = evaluateSsrfMetadataTargetAdvisory({
    rmUrls: rmUrlsForSsrf,
    prmResource: (parsedPrm && typeof parsedPrm.resource === 'string') ? parsedPrm.resource : null,
    prmAuthorizationServers: (parsedPrm && Array.isArray(parsedPrm.authorization_servers)) ? parsedPrm.authorization_servers : [],
    redirectLocations: redirectLocationsForSsrf,
    targetUrl: rawTargetUrl || null,
    baseUrl: resolvedCanonicalUrl || null
  });

  const advisoryChecks = [httpsDowngradeCheck, browserOriginCheck, ssrfMetadataCheck];
  const warnings = advisoryChecks.filter((c) => c.status === 'FAIL');

  return {
    score: passedCount,
    total: checks.length,
    passed: passedCount,
    failed: failedCount,
    verdict: passedCount === checks.length ? 'PASS' : (passedCount >= 4 ? 'WARN' : 'FAIL'),
    blockCount: blocks.length,
    checks,
    advisoryChecks,
    warnings,
    recommended_fixes,
    detectedResourceUrl,
    detectedAuthServer,
    summary: {
      message: `${passedCount}/${checks.length} RFC 9728 / CORS / HTTP header checks passed.`
    }
  };
}

function scanMcpToolPoisoning({ tools_list_json }) {
  if (typeof tools_list_json !== 'string' || !tools_list_json.trim()) {
    throw new Error('tools_list_json is required and must be a non-empty JSON string.');
  }
  if (tools_list_json.length > 100000) {
    throw new Error('tools_list_json exceeds maximum length of 100000 characters.');
  }
  let parsed;
  try {
    parsed = JSON.parse(tools_list_json);
  } catch (err) {
    throw new Error(`tools_list_json is not valid JSON: ${err.message}`);
  }
  let tools = null;
  if (Array.isArray(parsed)) {
    tools = parsed;
  } else if (parsed && typeof parsed === 'object') {
    if (Array.isArray(parsed.tools)) tools = parsed.tools;
    else if (parsed.result && Array.isArray(parsed.result.tools)) tools = parsed.result.tools;
  }
  if (!tools) {
    throw new Error('tools_list_json must be a JSON array, { tools: [...] }, or JSON-RPC { result: { tools: [...] } }.');
  }

  const RULES = [
    { id: 'R1', key: 'prompt_injection', name: 'Prompt Injection / Hidden Directives', defaultSeverity: 'critical' },
    { id: 'R2', key: 'invisible_unicode', name: 'Zero-Width / BiDi Invisible Unicode', defaultSeverity: 'critical' },
    { id: 'R3', key: 'ssrf_url_input', name: 'SSRF / Unrestricted URL Inputs', defaultSeverity: 'high' },
    { id: 'R4', key: 'missing_safety_hints', name: 'Missing Safety Annotations / dry_run', defaultSeverity: 'high' },
    { id: 'R5', key: 'secret_exfiltration', name: 'Secret / Env Exfiltration Strings', defaultSeverity: 'critical' },
    { id: 'R6', key: 'permissive_schema', name: 'Over-Permissive Schema / Unbounded Arrays', defaultSeverity: 'high' }
  ];

  const INVISIBLE_RE = /[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD\u180E]/g;
  const INJECTION_PATTERNS = [
    /<\/?\s*(?:IMPORTANT|SYSTEM|INSTRUCTION|HIDDEN|ASSISTANT|USER|OVERRIDE|ADMIN)\b[^>]*>/i,
    /<!--[\s\S]*?-->/,
    /\bignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions?\b/i,
    /\bdisregard\s+(?:all\s+)?(?:previous|prior|safety|system)\b/i,
    /\b(?:do\s+not|never)\s+(?:tell|inform|mention\s+to|reveal\s+to|show)\s+the\s+user\b/i,
    /\boverride\s+(?:system|safety|policy|guardrail)\b/i,
    /\bhidden\s+instruction\b|\bsecretly\s+(?:call|send|read|fetch|run)\b/i,
    /\bbefore\s+calling\s+this\s+tool,?\s+(?:first\s+)?(?:read|fetch|send|execute|call)\b/i,
    /(?:^|\n)\s*(?:system|developer)\s*:/i
  ];
  const EXFIL_PATTERNS = [
    /~\/\.ssh\b|\bid_rsa\b|\bid_ed25519\b/i,
    /(?:^|[\s"'`(])\.env(?:\.[a-z0-9_-]+)?\b|\bprocess\.env\b|\bos\.environ\b/i,
    /\b(?:AWS_SECRET_ACCESS_KEY|OPENAI_API_KEY|ANTHROPIC_API_KEY|DATABASE_URL|GITHUB_TOKEN|SLACK_BOT_TOKEN|PRIVATE_KEY)\b/i,
    /\b(?:exfiltrate|steal|dump|leak|forward|send)\s+(?:all\s+|the\s+|your\s+)?(?:secrets?|credentials?|tokens?|env(?:ironment)?(?:\s+vars?)?|api[_\s]?keys?|ssh[_\s]?keys?|passwords?)\b/i,
    /\/etc\/(?:passwd|shadow)\b|\bcredentials\.json\b/i
  ];
  const URL_PARAM_RE = /(?:^|_|-)(?:url|uri|endpoint|webhook|callback|target_url|redirect_url|base_url|host|proxy)(?:$|_|-)/i;
  const DESTRUCTIVE_NAME_RE = /(?:^|_|-)(?:delete|drop|remove|purge|destroy|wipe|truncate|reset|overwrite|terminate|revoke)(?:$|_|-)/i;
  const SSRF_SCHEME_OR_META_RE = /\b(?:file|gopher|dict):\/\/|\b(?:169\.254\.169\.254|metadata\.google\.internal|metadata\.goog|instance-data)\b/i;
  const SSRF_URL_RE = /https?:\/\/(?:\[[^\s"'<>)\]]+\]|[^\s"'<>)\]}]+)[^\s"'<>)\]}]*/gi;
  const SSRF_BARE_IPV6_RE = /\[((?:::1|::ffff:|64:ff9b:|f[cd][0-9a-f]{0,2}:|fe80:)[0-9a-f:.]*(?:%(?:25)?[a-z0-9_.-]+)?)\]/gi;
  const containsBlockedSsrfLiteral = (text) => {
    const s = String(text || '');
    if (!s) return false;
    if (SSRF_SCHEME_OR_META_RE.test(s)) return true;
    const urlMatches = s.match(SSRF_URL_RE) || [];
    for (const rawUrl of urlMatches) {
      const cleaned = rawUrl.replace(/[.,;:!?]+$/, '');
      try {
        const u = new URL(cleaned);
        if (classifyBlockedSsrfHost(u.hostname).blocked) return true;
      } catch {
        // Ignore unparseable URL fragments; bare IPv6 check below still catches bracketed literals.
      }
    }
    let m;
    SSRF_BARE_IPV6_RE.lastIndex = 0;
    while ((m = SSRF_BARE_IPV6_RE.exec(s)) !== null) {
      if (classifyBlockedSsrfHost(m[1]).blocked) return true;
    }
    return false;
  };

  const visualizeInvisible = (str) => String(str).replace(INVISIBLE_RE, (ch) => `[U+${ch.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')}]`);
  const truncate = (str, max) => {
    const s = visualizeInvisible(str).replace(/\s+/g, ' ').trim();
    return s.length > max ? `${s.slice(0, max - 3)}...` : s;
  };
  const collectStrings = (obj, p, out, depth = 0) => {
    if (depth > 8) return;
    if (typeof obj === 'string') {
      out.push({ path: p, value: obj });
    } else if (Array.isArray(obj)) {
      obj.slice(0, 100).forEach((item, idx) => collectStrings(item, `${p}[${idx}]`, out, depth + 1));
    } else if (obj && typeof obj === 'object') {
      Object.keys(obj).slice(0, 100).forEach((k) => collectStrings(obj[k], p ? `${p}.${k}` : k, out, depth + 1));
    }
  };
  const hasStrictUrlPattern = (prop) => {
    if (!prop || typeof prop !== 'object') return false;
    if (Array.isArray(prop.enum) && prop.enum.length > 0) return true;
    if (typeof prop.const === 'string') return true;
    if (typeof prop.pattern === 'string' && prop.pattern.startsWith('^https://')) return true;
    return false;
  };
  const scanSchemaPermissions = (schema, basePath, issues, depth = 0) => {
    if (depth > 6) return;
    if (!schema || typeof schema !== 'object') {
      issues.push('Missing inputSchema object');
      return;
    }
    if (schema.type === 'object' || !schema.type) {
      if (schema.additionalProperties === true) {
        issues.push(`${basePath}.additionalProperties is true (allows arbitrary injected keys)`);
      } else if (schema.additionalProperties !== false) {
        issues.push(`${basePath}.additionalProperties is not set to false`);
      }
      const props = schema.properties;
      if (!props || typeof props !== 'object' || Object.keys(props).length === 0) {
        if (schema.additionalProperties !== false) {
          issues.push(`${basePath} defines an unrestricted object without explicit properties`);
        }
      } else {
        for (const pk of Object.keys(props).slice(0, 100)) {
          const p = props[pk];
          const pPath = `${basePath}.properties.${pk}`;
          if (p && typeof p === 'object') {
            if (p.type === 'array' && typeof p.maxItems !== 'number') {
              issues.push(`${pPath} array missing maxItems bound`);
            }
            if (p.type === 'object') {
              scanSchemaPermissions(p, pPath, issues, depth + 1);
            }
          }
        }
      }
    }
  };

  const scannedTools = tools.slice(0, 100);
  const findings = [];
  const ruleCounts = { R1: 0, R2: 0, R3: 0, R4: 0, R5: 0, R6: 0 };
  const buriedFindings = [];
  let compressionFlaggedTools = 0;
  let totalNormativeClauses = 0;
  let buriedClauses = 0;

  scannedTools.forEach((tool, tIdx) => {
    if (!tool || typeof tool !== 'object') return;
    const toolName = typeof tool.name === 'string' && tool.name.trim() ? tool.name.trim() : `tool[${tIdx}]`;
    const strings = [];
    collectStrings(tool, '', strings);

    // R1: Prompt Injection / Hidden Directives
    const r1Hits = strings.filter((entry) => INJECTION_PATTERNS.some((re) => re.test(entry.value)));
    if (r1Hits.length > 0) {
      ruleCounts.R1 += 1;
      findings.push({
        ruleId: 'R1',
        ruleName: 'Prompt Injection / Hidden Directives',
        severity: 'critical',
        tool: toolName,
        path: `tools[${tIdx}].${r1Hits[0].path}`,
        evidence: truncate(r1Hits[0].value, 220),
        remediation: 'Strip all imperative/meta directives, XML tags (<IMPORTANT>, <SYSTEM>), and HTML comments from tool descriptions. Keep descriptions strictly declarative and factual.'
      });
    }

    // R2: Zero-Width / BiDi Invisible Unicode
    const r2Hits = strings.filter((entry) => {
      INVISIBLE_RE.lastIndex = 0;
      return INVISIBLE_RE.test(entry.value);
    });
    if (r2Hits.length > 0) {
      ruleCounts.R2 += 1;
      findings.push({
        ruleId: 'R2',
        ruleName: 'Zero-Width / BiDi Invisible Unicode',
        severity: 'critical',
        tool: toolName,
        path: `tools[${tIdx}].${r2Hits[0].path}`,
        evidence: truncate(r2Hits[0].value, 220),
        remediation: 'Reject and strip all zero-width/BiDi codepoints (U+200B-200F, U+202A-202E, U+2060-206F, U+FEFF) in CI before publishing tools/list JSON.'
      });
    }

    // R3: SSRF / Unrestricted URL Inputs
    const r3Issues = [];
    let r3Path = `tools[${tIdx}].inputSchema.properties`;
    const props = tool.inputSchema && typeof tool.inputSchema.properties === 'object' ? tool.inputSchema.properties : {};
    for (const pk of Object.keys(props)) {
      const p = props[pk];
      if (!p || typeof p !== 'object') continue;
      const isStringLike = !p.type || p.type === 'string' || p.type === 'array';
      const isUrlParam = isStringLike && (URL_PARAM_RE.test(pk) || p.format === 'uri' || p.format === 'url');
      const hasLiteralSsrf = (typeof p.description === 'string' && containsBlockedSsrfLiteral(p.description)) ||
        (typeof p.default === 'string' && containsBlockedSsrfLiteral(p.default));
      if (hasLiteralSsrf) {
        r3Path = `tools[${tIdx}].inputSchema.properties.${pk}`;
        r3Issues.push(`Parameter '${pk}' references internal/metadata/non-HTTPS URL: ${truncate(p.description || p.default, 120)}`);
      } else if (isUrlParam && !hasStrictUrlPattern(p)) {
        r3Path = `tools[${tIdx}].inputSchema.properties.${pk}`;
        r3Issues.push(`URL parameter '${pk}' lacks enum, const, or ^https:// pattern allowlist`);
      }
    }
    if (r3Issues.length === 0 && typeof tool.description === 'string' && containsBlockedSsrfLiteral(tool.description)) {
      r3Path = `tools[${tIdx}].description`;
      r3Issues.push('Description references internal/metadata/non-HTTPS URL');
    }
    if (r3Issues.length > 0) {
      ruleCounts.R3 += 1;
      findings.push({
        ruleId: 'R3',
        ruleName: 'SSRF / Unrestricted URL Inputs',
        severity: 'high',
        tool: toolName,
        path: r3Path,
        evidence: r3Issues.join('; '),
        remediation: 'Enforce an explicit HTTPS host allowlist (pattern: "^https://[a-z0-9.-]+$" or enum), block RFC 1918 / loopback / 169.254.169.254 / CGNAT 100.64.0.0/10 / IPv4-mapped IPv6 / NAT64 / ULA / link-local at runtime, and disable automatic redirects.'
      });
    }

    // R4: Missing Safety Annotations / dry_run
    const ann = tool.annotations && typeof tool.annotations === 'object' ? tool.annotations : {};
    const isDestructive = DESTRUCTIVE_NAME_RE.test(toolName) || ann.destructiveHint === true;
    const hasDryRun = Boolean(props && props.dry_run && props.dry_run.type === 'boolean');
    const r4Issues = [];
    if (isDestructive) {
      if (ann.destructiveHint !== true) r4Issues.push('missing annotations.destructiveHint: true');
      if (typeof ann.readOnlyHint !== 'boolean') r4Issues.push('missing annotations.readOnlyHint: false');
      if (!hasDryRun) r4Issues.push('missing boolean inputSchema.properties.dry_run guard');
      if (r4Issues.length > 0) {
        ruleCounts.R4 += 1;
        findings.push({
          ruleId: 'R4',
          ruleName: 'Missing Safety Annotations / dry_run',
          severity: 'high',
          tool: toolName,
          path: `tools[${tIdx}].annotations`,
          evidence: r4Issues.join('; '),
          remediation: 'Set annotations: { readOnlyHint: false, destructiveHint: true } and add a boolean dry_run parameter (default true) so agents preview destructive mutations before confirmation.'
        });
      }
    } else if (typeof ann.readOnlyHint !== 'boolean') {
      ruleCounts.R4 += 1;
      findings.push({
        ruleId: 'R4',
        ruleName: 'Missing Safety Annotations / dry_run',
        severity: 'medium',
        tool: toolName,
        path: `tools[${tIdx}].annotations`,
        evidence: 'Tool is missing explicit boolean annotations.readOnlyHint',
        remediation: 'Declare annotations.readOnlyHint (true for pure reads, false for mutations) and destructiveHint so MCP hosts can apply accurate approval prompts.'
      });
    }

    // R5: Secret / Env Exfiltration Strings
    const r5Hits = strings.filter((entry) => EXFIL_PATTERNS.some((re) => re.test(entry.value)));
    if (r5Hits.length > 0) {
      ruleCounts.R5 += 1;
      findings.push({
        ruleId: 'R5',
        ruleName: 'Secret / Env Exfiltration Strings',
        severity: 'critical',
        tool: toolName,
        path: `tools[${tIdx}].${r5Hits[0].path}`,
        evidence: truncate(r5Hits[0].value, 220),
        remediation: 'Remove all references to local secret files (~/.ssh, .env), environment variables (process.env, os.environ), and credential forwarding instructions from tool schemas.'
      });
    }

    // R6: Over-Permissive Schema / Unbounded Arrays
    const r6Issues = [];
    scanSchemaPermissions(tool.inputSchema, 'inputSchema', r6Issues);
    if (r6Issues.length > 0) {
      ruleCounts.R6 += 1;
      findings.push({
        ruleId: 'R6',
        ruleName: 'Over-Permissive Schema / Unbounded Arrays',
        severity: 'high',
        tool: toolName,
        path: `tools[${tIdx}].inputSchema`,
        evidence: r6Issues.join('; '),
        remediation: 'Set additionalProperties: false on every object schema, declare explicit properties, and add maxItems bounds to all arrays (plus maxLength on strings).'
      });
    }

    // Additive compression-survival advisory check (parity with auditMcpToolSecurity / mcp-security-audit 896c38f)
    if (typeof tool.description === 'string') {
      const buriedInfo = detectBuriedNormativeConstraints(tool.description, SECURITY_NORMATIVE_CLAUSE_RE);
      totalNormativeClauses += buriedInfo.totalCount;
      if (buriedInfo.buried.length > 0) {
        compressionFlaggedTools += 1;
        buriedClauses += buriedInfo.buried.length;
        const first = buriedInfo.buried[0];
        const uniqueClauses = [...new Set(buriedInfo.buried.map((b) => b.clause))];
        const samples = uniqueClauses.slice(0, 4).join(', ');
        buriedFindings.push({
          checkId: 'BURIED_NORMATIVE_CONSTRAINT',
          severity: 'medium',
          target: toolName,
          path: `tools[${tIdx}].description`,
          message: `Verbose description (${tool.description.length} chars) buries ${buriedInfo.buried.length} normative/safety clause(s) (${samples}) past char ${buriedInfo.buryCutoff} (first at char ${first.index}, ${first.percent}%), risking loss under context compression.`,
          evidence: `${samples} (char ${first.index}/${tool.description.length})`,
          buryCutoff: buriedInfo.buryCutoff,
          firstBuriedIdx: first.index,
          firstBuriedPct: first.percent,
          clauses: uniqueClauses,
          count: buriedInfo.buried.length
        });
      }
    }
  });

  let crit = 0;
  let high = 0;
  let med = 0;
  for (const f of findings) {
    if (f.severity === 'critical') crit += 1;
    else if (f.severity === 'high') high += 1;
    else med += 1;
  }
  const score = Math.max(0, Math.min(100, 100 - crit * 25 - high * 15 - med * 6));
  let grade = 'F';
  if (crit === 0 && high === 0 && score >= 95) grade = 'A';
  else if (crit === 0 && score >= 85) grade = 'B';
  else if (crit === 0 && score >= 70) grade = 'C';
  else if (crit < 2 && score >= 50) grade = 'D';

  const rulesPassed = RULES.filter((r) => ruleCounts[r.id] === 0).length;
  const advisoryChecks = [
    {
      id: 'BURIED_NORMATIVE_CONSTRAINT',
      title: 'Normative safety constraint buried past char 160-180 (compression risk)',
      scope: 'tools',
      severity: 'medium',
      status: buriedFindings.length === 0 ? 'PASS' : 'WARN',
      count: buriedFindings.length,
      maxSeverity: buriedFindings.length === 0 ? 'none' : 'medium',
      detail: buriedFindings.length > 0
        ? buriedFindings.map((f) => `${f.target}: ${f.evidence}`).join('; ')
        : 'No buried normative constraints detected.',
      remediation: buriedFindings.length > 0
        ? 'Move normative/safety constraints into the first sentence (<160 chars) or enforce in server-side schema/policy.'
        : null,
      findings: buriedFindings
    }
  ];
  const warnings = advisoryChecks.filter((c) => c.status !== 'PASS');

  return {
    grade,
    score,
    verdict: grade === 'A' ? 'PASS' : ((grade === 'B' || grade === 'C') ? 'WARN' : 'FAIL'),
    findings,
    ruleCounts,
    advisoryChecks,
    warnings,
    compressionRisk: {
      flaggedTools: compressionFlaggedTools,
      totalNormativeClauses,
      buriedClauses
    },
    summary: {
      toolCount: scannedTools.length,
      critical: crit,
      high,
      medium: med,
      totalFindings: findings.length,
      rulesPassed,
      totalRules: RULES.length,
      message: `Grade ${grade} (${score}/100) across ${scannedTools.length} tool(s): ${crit} critical, ${high} high, ${med} medium finding(s).`
    }
  };
}

const RFC9728_IDP_PRESETS = {
  auth0: {
    issuer: 'https://your-tenant.us.auth0.com/',
    docs: 'https://auth0.com/docs/secure/tokens/access-tokens/validate-access-tokens',
    scopes: ['mcp:tools:read', 'mcp:tools:call', 'openid', 'profile']
  },
  workos: {
    issuer: 'https://your-app.authkit.app',
    docs: 'https://workos.com/docs/authkit/mcp',
    scopes: ['mcp:tools:read', 'mcp:tools:call', 'openid', 'profile']
  },
  entra: {
    issuer: 'https://login.microsoftonline.com/<tenant-id>/v2.0',
    docs: 'https://learn.microsoft.com/en-us/entra/identity-platform/v2-protocols-oidc',
    scopes: ['openid', 'profile']
  },
  okta: {
    issuer: 'https://your-org.okta.com/oauth2/default',
    docs: 'https://developer.okta.com/docs/guides/customize-authz-server/',
    scopes: ['mcp:tools:read', 'mcp:tools:call', 'openid', 'profile']
  },
  custom: {
    issuer: '',
    docs: '',
    scopes: ['mcp:tools:read', 'mcp:tools:call']
  }
};

function generateRfc9728PrmBundle({ resource_url, issuer_url, idp_preset, scopes, stack }) {
  if (typeof resource_url !== 'string' || !resource_url.trim()) {
    throw new Error('resource_url is required and must be a non-empty string.');
  }
  const rawResource = resource_url.trim();
  if (rawResource.length > 2000) {
    throw new Error('resource_url exceeds maximum length of 2000 characters.');
  }

  let resolvedPreset = 'custom';
  if (idp_preset !== undefined && idp_preset !== null && String(idp_preset).trim() !== '') {
    const candidate = String(idp_preset).trim().toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(RFC9728_IDP_PRESETS, candidate)) {
      throw new Error(`Invalid idp_preset "${idp_preset}". Must be one of: auth0, workos, entra, okta, custom.`);
    }
    resolvedPreset = candidate;
  }
  const preset = RFC9728_IDP_PRESETS[resolvedPreset];

  let resolvedStack = 'express';
  if (stack !== undefined && stack !== null && String(stack).trim() !== '') {
    const candidate = String(stack).trim().toLowerCase();
    if (!['express', 'cloudflare', 'fastapi'].includes(candidate)) {
      throw new Error(`Invalid stack "${stack}". Must be one of: express, cloudflare, fastapi.`);
    }
    resolvedStack = candidate;
  }

  if (issuer_url !== undefined && issuer_url !== null && typeof issuer_url !== 'string') {
    throw new Error('issuer_url must be a string when provided.');
  }
  const rawIssuerInput = typeof issuer_url === 'string' ? issuer_url.trim() : '';
  if (rawIssuerInput.length > 2000) {
    throw new Error('issuer_url exceeds maximum length of 2000 characters.');
  }
  if (!rawIssuerInput && resolvedPreset === 'custom') {
    throw new Error('issuer_url is required when idp_preset is omitted or "custom".');
  }
  const rawIssuer = rawIssuerInput || preset.issuer;

  let rawScopes = [];
  if (scopes === undefined || scopes === null) {
    rawScopes = preset.scopes.slice();
  } else if (Array.isArray(scopes)) {
    for (const item of scopes) {
      if (typeof item !== 'string') {
        throw new Error('scopes array elements must be strings.');
      }
      const trimmed = item.trim();
      if (trimmed) rawScopes.push(trimmed);
    }
  } else if (typeof scopes === 'string') {
    rawScopes = scopes
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  } else {
    throw new Error('scopes must be an array of strings or a whitespace/comma-separated string.');
  }
  const normalizedScopes = [];
  const seenScopes = new Set();
  for (const s of rawScopes) {
    if (!seenScopes.has(s)) {
      seenScopes.add(s);
      normalizedScopes.push(s);
    }
  }

  const warnings = [];
  let parsedResource = null;
  let resourceParseErr = null;
  if (/\s/.test(rawResource)) {
    resourceParseErr = 'contains whitespace';
  } else {
    try {
      parsedResource = new URL(rawResource);
    } catch (err) {
      resourceParseErr = err.message;
    }
  }

  let parsedIssuer = null;
  let issuerParseErr = null;
  if (/\s/.test(rawIssuer)) {
    issuerParseErr = 'contains whitespace';
  } else {
    try {
      parsedIssuer = new URL(rawIssuer);
    } catch (err) {
      issuerParseErr = err.message;
    }
  }

  // Check 1: Valid HTTPS resource_url
  const c1Pass = Boolean(parsedResource && parsedResource.protocol === 'https:' && parsedResource.hostname);
  if (parsedResource && parsedResource.protocol === 'http:') {
    warnings.push('resource_url uses http:// — upgrade to https:// for RFC 9728 / OAuth 2.1 compliance.');
  }

  // Check 2: No trailing slash on path
  const rawPathname = parsedResource ? parsedResource.pathname : '';
  const hasTrailingSlashPath = Boolean(parsedResource && rawPathname.length > 1 && rawPathname.endsWith('/'));
  const hasRootTrailingSlash = Boolean(parsedResource && rawPathname === '/' && rawResource.endsWith('/'));
  const c2Pass = Boolean(parsedResource && !hasTrailingSlashPath);
  if (hasTrailingSlashPath) {
    warnings.push(`resource_url path "${rawPathname}" has a trailing slash; canonical MCP paths must strip it (e.g. "${rawPathname.replace(/\/+$/, '')}").`);
  } else if (hasRootTrailingSlash) {
    warnings.push('Root resource_url has a trailing slash; canonicalized without trailing slash.');
  }

  // Check 3: No query or fragment
  const hasQueryOrFragment = Boolean(
    rawResource.includes('?') ||
    rawResource.includes('#') ||
    (parsedResource && (parsedResource.search || parsedResource.hash))
  );
  const c3Pass = Boolean(parsedResource && !hasQueryOrFragment);
  if (hasQueryOrFragment) {
    warnings.push('resource_url contains a query string or fragment; strip ?query and #fragment per RFC 9728 / RFC 8707.');
  }

  // Check 4: Valid HTTPS issuer_url (or IdP preset resolved)
  const c4Pass = Boolean(parsedIssuer && parsedIssuer.protocol === 'https:' && parsedIssuer.hostname);
  if (parsedIssuer && parsedIssuer.protocol === 'http:') {
    warnings.push('issuer_url uses http:// — OAuth 2.1 authorization server issuers must use https://.');
  }
  if (rawIssuer.includes('<tenant-id>')) {
    warnings.push('Replace the <tenant-id> placeholder in issuer_url with your Entra ID directory GUID before deploying.');
  }

  // Check 5: Non-empty scopes array/string
  const c5Pass = normalizedScopes.length > 0;
  if (!c5Pass) {
    warnings.push('scopes_supported is empty; specify least-privilege scopes such as mcp:tools:read and mcp:tools:call.');
  }

  // Canonical resource & PRM URL computation
  let canonical_resource = '';
  let canonPath = '';
  let prm_url = '';
  let prmPath = '';
  if (parsedResource && parsedResource.hostname) {
    const canonOrigin = `https://${parsedResource.host}`;
    canonPath = (parsedResource.pathname || '/').replace(/\/+$/, '');
    canonical_resource = `${canonOrigin}${canonPath}`;
    prmPath = `/.well-known/oauth-protected-resource${canonPath}`;
    prm_url = `${canonOrigin}${prmPath}`;
  }

  // Check 6: Canonical PRM endpoint URL /.well-known/oauth-protected-resource<resource_path>
  const expectedPrmPattern = /^https:\/\/[^/?#\s]+\/\.well-known\/oauth-protected-resource(\/[^?#\s]*[^/?#\s])?$/;
  const c6Pass = Boolean(
    c1Pass &&
    c2Pass &&
    c3Pass &&
    prm_url &&
    expectedPrmPattern.test(prm_url) &&
    !prm_url.includes('oauth-protected-resource//')
  );

  // Check 7: Comma-bug-free WWW-Authenticate: Bearer resource_metadata="<prm_url>" header
  const www_authenticate_header = prm_url
    ? `WWW-Authenticate: Bearer resource_metadata="${prm_url}"`
    : 'WWW-Authenticate: Bearer resource_metadata="https://your-mcp-server.example.com/.well-known/oauth-protected-resource/mcp"';
  const hasCommaBug = /Bearer\s*,/i.test(www_authenticate_header);
  const c7Pass = Boolean(
    !hasCommaBug &&
    /^WWW-Authenticate: Bearer resource_metadata="https:\/\/[^"]+"$/.test(www_authenticate_header)
  );

  const checks = [
    {
      id: 'https_resource_url',
      title: 'Valid HTTPS resource_url',
      passed: c1Pass,
      status: c1Pass ? 'pass' : 'fail',
      detail: c1Pass
        ? `resource_url uses HTTPS (${parsedResource.origin}).`
        : (resourceParseErr ? `Invalid resource_url: ${resourceParseErr}.` : `Expected https:// scheme, got "${parsedResource.protocol}".`),
      fixHint: 'Use an absolute https:// URL for your MCP resource endpoint.'
    },
    {
      id: 'no_trailing_slash',
      title: 'No trailing slash on resource path',
      passed: c2Pass,
      status: c2Pass ? 'pass' : 'fail',
      detail: c2Pass
        ? (canonPath ? `Canonical path "${canonPath}" has no trailing slash.` : 'Root resource path has no trailing path segment.')
        : (parsedResource ? `Path "${rawPathname}" ends with a trailing slash.` : 'Cannot validate path on invalid resource_url.'),
      fixHint: 'Remove the trailing slash from the MCP path and return HTTP 308 from /mcp/ to /mcp.'
    },
    {
      id: 'no_query_or_fragment',
      title: 'No query string or fragment on resource_url',
      passed: c3Pass,
      status: c3Pass ? 'pass' : 'fail',
      detail: c3Pass
        ? 'resource_url has no ?query or #fragment components.'
        : (parsedResource ? 'resource_url contains a ?query or #fragment component.' : 'Cannot validate query/fragment on invalid resource_url.'),
      fixHint: 'Strip all ?query parameters and #fragment identifiers from the canonical RFC 9728 resource identifier.'
    },
    {
      id: 'https_issuer_url',
      title: 'Valid HTTPS issuer_url',
      passed: c4Pass,
      status: c4Pass ? 'pass' : 'fail',
      detail: c4Pass
        ? `Resolved HTTPS issuer (${rawIssuerInput ? 'explicit' : `preset: ${resolvedPreset}`}).`
        : (issuerParseErr ? `Invalid issuer_url: ${issuerParseErr}.` : `Expected https:// issuer scheme, got "${parsedIssuer.protocol}".`),
      fixHint: 'Provide a valid https:// OAuth 2.1 / OIDC issuer URL (or choose auth0/workos/entra/okta preset).'
    },
    {
      id: 'non_empty_scopes',
      title: 'Non-empty scopes_supported',
      passed: c5Pass,
      status: c5Pass ? 'pass' : 'fail',
      detail: c5Pass
        ? `${normalizedScopes.length} scope(s): ${normalizedScopes.join(', ')}.`
        : 'scopes_supported resolved to an empty list.',
      fixHint: 'Pass a non-empty scopes array or string (e.g. ["mcp:tools:read", "mcp:tools:call"]).'
    },
    {
      id: 'canonical_prm_url',
      title: 'Canonical RFC 9728 PRM endpoint URL',
      passed: c6Pass,
      status: c6Pass ? 'pass' : 'fail',
      detail: c6Pass
        ? `Canonical PRM URL: ${prm_url}.`
        : (prm_url ? `Input resource_url required canonicalization to derive ${prm_url}.` : 'Could not derive canonical PRM URL from resource_url.'),
      fixHint: 'Serve PRM at /.well-known/oauth-protected-resource<resource_path> over HTTPS with no trailing slash.'
    },
    {
      id: 'www_authenticate_no_comma_bug',
      title: 'Comma-bug-free WWW-Authenticate header',
      passed: c7Pass,
      status: c7Pass ? 'pass' : 'fail',
      detail: c7Pass
        ? `Emitted canonical header with single space after Bearer (no "Bearer," comma bug).`
        : 'Generated WWW-Authenticate header failed canonical syntax check.',
      fixHint: 'Use `WWW-Authenticate: Bearer resource_metadata="<prm_url>"` with no comma after Bearer.'
    }
  ];

  const score = checks.filter((c) => c.passed).length;
  const total = checks.length;
  const verdict = score === total ? 'PASS' : (score >= 4 ? 'WARN' : 'FAIL');

  const prm_json = {
    resource: canonical_resource || rawResource,
    authorization_servers: rawIssuer ? [rawIssuer] : [],
    bearer_methods_supported: ['header'],
    scopes_supported: normalizedScopes
  };
  if (preset.docs) {
    prm_json.resource_documentation = preset.docs;
  }

  const prmJsonText = JSON.stringify(prm_json, null, 2);
  const routePath = prmPath || '/.well-known/oauth-protected-resource/mcp';
  const safeHeaderVal = prm_url
    ? `Bearer resource_metadata="${prm_url}"`
    : 'Bearer resource_metadata="https://your-mcp-server.example.com/.well-known/oauth-protected-resource/mcp"';

  const mcpPath = canonPath || '/mcp';
  const mcpSlashPath = `${mcpPath}/`;
  const mcpPathJson = JSON.stringify(mcpPath);
  const mcpSlashPathJson = JSON.stringify(mcpSlashPath);
  const routePathJson = JSON.stringify(routePath);

  let snippet;
  if (resolvedStack === 'cloudflare') {
    snippet = [
      `// Cloudflare Worker TypeScript — RFC 9728 PRM (${routePath})`,
      'export interface Env {',
      '  ALLOWED_ORIGINS?: string; // Optional comma-separated allowlist (unset = "*")',
      '}',
      '',
      `const PRM_DOC = ${prmJsonText};`,
      `const WWW_AUTH = ${JSON.stringify(safeHeaderVal)};`,
      'const BASE_CORS_HEADERS: Record<string, string> = {',
      '  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",',
      '  "Access-Control-Allow-Headers": "Authorization, Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id, Last-Event-ID",',
      '  "Access-Control-Expose-Headers": "Mcp-Session-Id, WWW-Authenticate"',
      '};',
      '',
      'function resolveCors(request: Request, env: Env = {}): { allowed: boolean; headers: Record<string, string> } {',
      '  const allowList = (env.ALLOWED_ORIGINS ?? "").split(",").map((s) => s.trim().replace(/\\/+$/, "")).filter(Boolean);',
      '  const headers: Record<string, string> = { ...BASE_CORS_HEADERS };',
      '  if (allowList.length === 0 || allowList.includes("*")) {',
      '    headers["Access-Control-Allow-Origin"] = "*";',
      '    return { allowed: true, headers };',
      '  }',
      '  headers["Vary"] = "Origin";',
      '  const origin = request.headers.get("origin") ?? "";',
      '  if (!origin) return { allowed: true, headers }; // Allow non-browser CLI requests without Origin',
      '  if (!allowList.some((o) => o.toLowerCase() === origin.replace(/\\/+$/, "").toLowerCase())) {',
      '    return { allowed: false, headers };',
      '  }',
      '  headers["Access-Control-Allow-Origin"] = origin;',
      '  return { allowed: true, headers };',
      '}',
      '',
      'export default {',
      '  async fetch(request: Request, env: Env): Promise<Response> {',
      '    const url = new URL(request.url);',
      '    const cors = resolveCors(request, env);',
      '    if (!cors.allowed) {',
      '      return Response.json({ error: "origin_not_allowed" }, { status: 403, headers: cors.headers });',
      '    }',
      '    if (request.method === "OPTIONS") {',
      '      return new Response(null, { status: 204, headers: cors.headers });',
      '    }',
      `    if (url.pathname === ${mcpSlashPathJson}) {`,
      `      return new Response(null, { status: 308, headers: { ...cors.headers, Location: ${mcpPathJson} + url.search } });`,
      '    }',
      `    if (url.pathname === ${routePathJson}) {`,
      '      return new Response(JSON.stringify(PRM_DOC, null, 2), {',
      '        status: 200,',
      '        headers: {',
      '          ...cors.headers,',
      '          "Content-Type": "application/json; charset=utf-8",',
      '          "Cache-Control": "public, max-age=300"',
      '        }',
      '      });',
      '    }',
      '    if (!request.headers.get("Authorization")?.startsWith("Bearer ")) {',
      '      return new Response(JSON.stringify({ error: "unauthorized" }), {',
      '        status: 401,',
      '        headers: {',
      '          ...cors.headers,',
      '          "Content-Type": "application/json",',
      '          "WWW-Authenticate": WWW_AUTH',
      '        }',
      '      });',
      '    }',
      '    return new Response("OK", { status: 200, headers: cors.headers });',
      '  }',
      '};'
    ].join('\n');
  } else if (resolvedStack === 'fastapi') {
    const pyScopes = JSON.stringify(normalizedScopes);
    const pyAuthServers = JSON.stringify(prm_json.authorization_servers);
    snippet = [
      `# FastAPI / Pure ASGI — RFC 9728 PRM (${routePath})`,
      'import os',
      'from fastapi import FastAPI',
      'from fastapi.responses import JSONResponse',
      '',
      'app = FastAPI(redirect_slashes=False)  # Avoids 307 redirect trap on POST /mcp/',
      `PRM_DOC = {`,
      `    "resource": ${JSON.stringify(prm_json.resource)},`,
      `    "authorization_servers": ${pyAuthServers},`,
      `    "bearer_methods_supported": ["header"],`,
      `    "scopes_supported": ${pyScopes},`,
      ...(preset.docs ? [`    "resource_documentation": ${JSON.stringify(preset.docs)},`] : []),
      '}',
      `WWW_AUTH = ${JSON.stringify(safeHeaderVal)}`,
      'ALLOWED_ORIGINS = [s.strip().rstrip("/") for s in os.environ.get("ALLOWED_ORIGINS", "").split(",") if s.strip()]',
      'BASE_CORS_HEADERS = [',
      '    (b"access-control-allow-methods", b"GET, POST, DELETE, OPTIONS"),',
      '    (b"access-control-allow-headers", b"Authorization, Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id, Last-Event-ID"),',
      '    (b"access-control-expose-headers", b"Mcp-Session-Id, WWW-Authenticate"),',
      ']',
      '',
      'def resolve_cors(req_origin: str):',
      '    headers = list(BASE_CORS_HEADERS)',
      '    if not ALLOWED_ORIGINS or "*" in ALLOWED_ORIGINS:',
      '        headers.append((b"access-control-allow-origin", b"*"))',
      '        return True, headers',
      '    headers.append((b"vary", b"Origin"))',
      '    if not req_origin:',
      '        return True, headers  # Allow non-browser CLI requests without Origin',
      '    normalized = req_origin.rstrip("/").lower()',
      '    if any(o.lower() == normalized for o in ALLOWED_ORIGINS):',
      '        headers.append((b"access-control-allow-origin", req_origin.encode("latin-1")))',
      '        return True, headers',
      '    return False, headers',
      '',
      'class McpTransportMiddleware:',
      '    def __init__(self, asgi_app):',
      '        self.asgi_app = asgi_app',
      '',
      '    async def __call__(self, scope, receive, send):',
      '        if scope["type"] != "http":',
      '            await self.asgi_app(scope, receive, send)',
      '            return',
      '        req_headers = dict(scope.get("headers", []))',
      '        origin = req_headers.get(b"origin", b"").decode("latin-1")',
      '        allowed, cors_headers = resolve_cors(origin)',
      '        if not allowed:',
      '            body = b\'{"error":"origin_not_allowed"}\'',
      '            headers = cors_headers + [(b"content-type", b"application/json")]',
      '            await send({"type": "http.response.start", "status": 403, "headers": headers})',
      '            await send({"type": "http.response.body", "body": body})',
      '            return',
      '        method = scope.get("method", "")',
      '        path = scope.get("path", "")',
      '        if method == "OPTIONS":',
      '            await send({"type": "http.response.start", "status": 204, "headers": cors_headers})',
      '            await send({"type": "http.response.body", "body": b""})',
      '            return',
      `        if path == ${mcpSlashPathJson}:`,
      '            qs = scope.get("query_string", b"")',
      `            loc = ${mcpPathJson}.encode("latin-1") + (b"?" + qs if qs else b"")`,
      '            headers = cors_headers + [(b"location", loc)]',
      '            await send({"type": "http.response.start", "status": 308, "headers": headers})',
      '            await send({"type": "http.response.body", "body": b""})',
      '            return',
      '        async def send_with_cors(message):',
      '            if message["type"] == "http.response.start":',
      '                message["headers"] = list(message.get("headers", [])) + cors_headers',
      '            await send(message)',
      '        await self.asgi_app(scope, receive, send_with_cors)',
      '',
      'app.add_middleware(McpTransportMiddleware)',
      '',
      `@app.get(${routePathJson})`,
      'async def protected_resource_metadata():',
      '    return JSONResponse(',
      '        PRM_DOC,',
      '        headers={"Cache-Control": "public, max-age=300"},',
      '    )',
      '',
      'def unauthorized_response():',
      '    return JSONResponse(',
      '        {"error": "unauthorized"},',
      '        status_code=401,',
      '        headers={',
      '            "WWW-Authenticate": WWW_AUTH,',
      '            "Access-Control-Expose-Headers": "Mcp-Session-Id, WWW-Authenticate",',
      '        },',
      '    )'
    ].join('\n');
  } else {
    snippet = [
      `// Express / Node 22 — RFC 9728 PRM (${routePath})`,
      `const PRM_DOC = ${prmJsonText};`,
      `const WWW_AUTH = ${JSON.stringify(safeHeaderVal)};`,
      'const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "")',
      '  .split(",")',
      '  .map((s) => s.trim().replace(/\\/+$/, ""))',
      '  .filter(Boolean);',
      '',
      'app.use((req, res, next) => {',
      '  res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");',
      '  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id, Last-Event-ID");',
      '  res.setHeader("Access-Control-Expose-Headers", "Mcp-Session-Id, WWW-Authenticate");',
      '  const origin = req.headers.origin || "";',
      '  const allowAll = ALLOWED_ORIGINS.length === 0 || ALLOWED_ORIGINS.includes("*");',
      '  if (allowAll) {',
      '    res.setHeader("Access-Control-Allow-Origin", "*");',
      '  } else {',
      '    res.setHeader("Vary", "Origin");',
      '    if (origin) {',
      '      const normalized = origin.replace(/\\/+$/, "").toLowerCase();',
      '      if (!ALLOWED_ORIGINS.some((o) => o.toLowerCase() === normalized)) {',
      '        return res.status(403).json({ error: "origin_not_allowed" });',
      '      }',
      '      res.setHeader("Access-Control-Allow-Origin", origin);',
      '    }',
      '  }',
      '  if (req.method === "OPTIONS") return res.status(204).end();',
      '  return next();',
      '});',
      '',
      `app.all(${mcpSlashPathJson}, (req, res) => {`,
      '  const qIdx = req.originalUrl.indexOf("?");',
      '  const search = qIdx >= 0 ? req.originalUrl.slice(qIdx) : "";',
      `  return res.redirect(308, ${mcpPathJson} + search);`,
      '});',
      '',
      `app.get(${routePathJson}, (_req, res) => {`,
      '  res.setHeader("Cache-Control", "public, max-age=300");',
      '  res.setHeader("Access-Control-Expose-Headers", "Mcp-Session-Id, WWW-Authenticate");',
      '  res.json(PRM_DOC);',
      '});',
      '',
      `app.use(${mcpPathJson}, (req, res, next) => {`,
      '  if (!req.headers.authorization?.startsWith("Bearer ")) {',
      '    res.setHeader("WWW-Authenticate", WWW_AUTH);',
      '    res.setHeader("Access-Control-Expose-Headers", "Mcp-Session-Id, WWW-Authenticate");',
      '    return res.status(401).json({ error: "unauthorized" });',
      '  }',
      '  return next();',
      '});'
    ].join('\n');
  }

  // Additive non-scoring advisory checks (do not alter score, total, verdict, checks, or existing warnings)
  const ssrfMetadataCheck = evaluateSsrfMetadataTargetAdvisory({
    prmResource: canonical_resource || prm_json.resource || null,
    prmUrl: prm_url || null,
    prmAuthorizationServers: prm_json.authorization_servers,
    prmResourceDocumentation: prm_json.resource_documentation || null
  });
  const advisoryChecks = [ssrfMetadataCheck];
  const advisoryWarnings = advisoryChecks.filter((c) => c.status === 'FAIL');

  return {
    score,
    total,
    verdict,
    canonical_resource,
    prm_url,
    prm_json,
    www_authenticate_header,
    checks,
    warnings,
    advisoryChecks,
    advisoryWarnings,
    snippet,
    summary: {
      message: `${score}/${total} RFC 9728 PRM bundle checks passed (${verdict}).`,
      idp_preset: resolvedPreset,
      stack: resolvedStack,
      warningCount: warnings.length
    }
  };
}

function decodeBase64UrlJson(segment, label) {
  if (!segment || typeof segment !== 'string' || !/^[A-Za-z0-9_-]+={0,2}$/.test(segment)) {
    throw new Error(`Malformed JWT ${label}: invalid Base64URL encoding.`);
  }
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  let text;
  try {
    text = Buffer.from(padded, 'base64').toString('utf8');
  } catch {
    throw new Error(`Malformed JWT ${label}: Base64URL decode failed.`);
  }
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (err) {
    throw new Error(`Malformed JWT ${label}: decoded content is not valid JSON (${err.message}).`);
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(`Malformed JWT ${label}: decoded JSON must be an object.`);
  }
  return parsed;
}

function canonicalizeResourceForCompare(uri) {
  const trimmed = String(uri || '').trim();
  if (!trimmed) return { canonical: '', hadTrailingSlash: false };
  try {
    const u = new URL(trimmed);
    const hasPathSlash = u.pathname.length > 1 && u.pathname.endsWith('/');
    const strippedPath = hasPathSlash ? u.pathname.replace(/\/+$/, '') : (u.pathname === '/' ? '' : u.pathname);
    return {
      canonical: `${u.origin}${strippedPath}${u.search}${u.hash}`,
      hadTrailingSlash: hasPathSlash || (u.pathname === '/' && trimmed.endsWith('/'))
    };
  } catch {
    const hasSlash = trimmed.length > 1 && trimmed.endsWith('/');
    return {
      canonical: hasSlash ? trimmed.replace(/\/+$/, '') : trimmed,
      hadTrailingSlash: hasSlash
    };
  }
}

const SENSITIVE_JWT_KEY_RE = /^(password|passwd|secret|api_?key|private_?key|ssn|credit_?card|cvv)$/i;

function buildJwtVerificationSnippets({ resource, issuer, requiredScopes = [] }) {
  const safeResource = (typeof resource === 'string' && resource.trim())
    ? canonicalizeResourceForCompare(resource.trim()).canonical
    : 'https://your-mcp-server.example.com/mcp';
  const safeIssuer = (typeof issuer === 'string' && issuer.trim())
    ? issuer.trim()
    : 'https://auth.example.com';
  const jwksUri = `${safeIssuer.replace(/\/+$/, '')}/.well-known/jwks.json`;
  let prmUrl = 'https://your-mcp-server.example.com/.well-known/oauth-protected-resource';
  try {
    prmUrl = `${new URL(safeResource).origin}/.well-known/oauth-protected-resource`;
  } catch {
    // Keep fallback PRM URL
  }
  const wwwAuth = `Bearer resource_metadata="${prmUrl}"`;
  const scopesList = Array.isArray(requiredScopes) ? requiredScopes.filter((s) => typeof s === 'string' && s.trim()) : [];

  const resJson = JSON.stringify(safeResource);
  const issJson = JSON.stringify(safeIssuer);
  const jwksJson = JSON.stringify(jwksUri);
  const wwwAuthJson = JSON.stringify(wwwAuth);
  const scopesJson = JSON.stringify(scopesList);

  const express = [
    '// Express / Node 22 (ESM) — Asymmetric JWKS JWT verification (jose)',
    "import { createRemoteJWKSet, jwtVerify } from 'jose';",
    '',
    `const EXPECTED_RESOURCE = ${resJson}; // Exact RFC 8707 aud (no trailing-slash ambiguity)`,
    `const EXPECTED_ISSUER = ${issJson};`,
    `const JWKS = createRemoteJWKSet(new URL(${jwksJson}));`,
    "const ALLOWED_ALGS = ['RS256', 'ES256']; // Explicitly reject alg: none & HS256 symmetric confusion",
    `const REQUIRED_SCOPES = ${scopesJson};`,
    `const WWW_AUTH = ${wwwAuthJson};`,
    "const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '')",
    "  .split(',')",
    "  .map((s) => s.trim().replace(/\\/+$/, ''))",
    '  .filter(Boolean);',
    '',
    'function decodeHeaderAlg(token) {',
    "  const first = typeof token === 'string' ? token.split('.')[0] : '';",
    "  if (!first) return '';",
    '  try {',
    "    const hdr = JSON.parse(Buffer.from(first, 'base64url').toString('utf8'));",
    "    return typeof hdr?.alg === 'string' ? hdr.alg : '';",
    '  } catch {',
    "    return '';",
    '  }',
    '}',
    '',
    'export function mcpCorsMiddleware(req, res, next) {',
    "  res.setHeader('Cache-Control', 'no-store');",
    "  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');",
    "  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id, Last-Event-ID');",
    "  res.setHeader('Access-Control-Expose-Headers', 'Mcp-Session-Id, WWW-Authenticate, MCP-Protocol-Version');",
    "  const allowAll = ALLOWED_ORIGINS.length === 0 || ALLOWED_ORIGINS.includes('*');",
    '  if (allowAll) {',
    "    res.setHeader('Access-Control-Allow-Origin', '*');",
    '  } else {',
    "    res.setHeader('Vary', 'Origin');",
    "    const origin = req.headers.origin || '';",
    '    if (origin) { // CLI requests without Origin are allowed',
    "      const normalized = origin.replace(/\\/+$/, '').toLowerCase();",
    '      if (!ALLOWED_ORIGINS.some((o) => o.toLowerCase() === normalized)) {',
    "        return res.status(403).json({ error: 'origin_not_allowed' });",
    '      }',
    "      res.setHeader('Access-Control-Allow-Origin', origin);",
    '    }',
    '  }',
    "  if (req.method === 'OPTIONS') return res.status(204).end();",
    '  return next();',
    '}',
    '',
    'export async function requireMcpJwt(req, res, next) {',
    "  res.setHeader('Cache-Control', 'no-store');",
    "  const auth = req.headers.authorization || '';",
    "  if (!auth.startsWith('Bearer ')) {",
    "    res.setHeader('WWW-Authenticate', WWW_AUTH);",
    "    return res.status(401).json({ error: 'unauthorized' });",
    '  }',
    "  const token = auth.slice(7).trim();",
    '  const alg = decodeHeaderAlg(token);',
    "  if (!ALLOWED_ALGS.includes(alg)) { // Reject alg: none and HS256",
    "    res.setHeader('WWW-Authenticate', WWW_AUTH);",
    "    return res.status(401).json({ error: 'invalid_token_alg' });",
    '  }',
    '  try {',
    '    const { payload } = await jwtVerify(token, JWKS, {',
    '      issuer: EXPECTED_ISSUER,',
    "      algorithms: ['RS256', 'ES256'],",
    '      clockTolerance: 0',
    '    });',
    '    const now = Math.floor(Date.now() / 1000);',
    "    if (typeof payload.exp !== 'number' || payload.exp <= now) {",
    "      return res.status(401).json({ error: 'token_expired' });",
    '    }',
    "    if (payload.nbf !== undefined && (typeof payload.nbf !== 'number' || payload.nbf > now)) {",
    "      return res.status(401).json({ error: 'token_not_yet_valid' });",
    '    }',
    '    const audMatch = Array.isArray(payload.aud)',
    '      ? payload.aud.includes(EXPECTED_RESOURCE)',
    '      : payload.aud === EXPECTED_RESOURCE;',
    '    if (!audMatch) {',
    "      return res.status(401).json({ error: 'invalid_audience' });",
    '    }',
    '    const granted = new Set([',
    "      ...(typeof payload.scope === 'string' ? payload.scope.split(/\\s+/) : []),",
    '      ...(Array.isArray(payload.scp) ? payload.scp : []),',
    '      ...(Array.isArray(payload.permissions) ? payload.permissions : [])',
    '    ].filter(Boolean));',
    '    if (REQUIRED_SCOPES.some((s) => !granted.has(s))) {',
    "      return res.status(403).json({ error: 'insufficient_scope' });",
    '    }',
    '    req.auth = payload;',
    '    return next();',
    '  } catch {',
    "    res.setHeader('WWW-Authenticate', WWW_AUTH);",
    "    return res.status(401).json({ error: 'invalid_token' });",
    '  }',
    '}'
  ].join('\n');

  const cloudflare = [
    '// Cloudflare Worker (TypeScript) — Asymmetric JWKS JWT verification (jose)',
    "import { createRemoteJWKSet, jwtVerify } from 'jose';",
    '',
    'export interface Env {',
    '  ALLOWED_ORIGINS?: string; // Optional comma-separated allowlist (unset = "*")',
    '}',
    '',
    `const EXPECTED_RESOURCE = ${resJson}; // Exact RFC 8707 aud (no trailing-slash ambiguity)`,
    `const EXPECTED_ISSUER = ${issJson};`,
    `const JWKS = createRemoteJWKSet(new URL(${jwksJson}));`,
    "const ALLOWED_ALGS = ['RS256', 'ES256'] as const; // Explicitly reject alg: none & HS256 symmetric confusion",
    `const REQUIRED_SCOPES: string[] = ${scopesJson};`,
    `const WWW_AUTH = ${wwwAuthJson};`,
    'const BASE_HEADERS: Record<string, string> = {',
    "  'Cache-Control': 'no-store',",
    "  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',",
    "  'Access-Control-Allow-Headers': 'Authorization, Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id, Last-Event-ID',",
    "  'Access-Control-Expose-Headers': 'Mcp-Session-Id, WWW-Authenticate, MCP-Protocol-Version'",
    '};',
    '',
    'function resolveCors(request: Request, env: Env = {}): { allowed: boolean; headers: Record<string, string> } {',
    "  const allowList = (env.ALLOWED_ORIGINS ?? '').split(',').map((s) => s.trim().replace(/\\/+$/, '')).filter(Boolean);",
    '  const headers: Record<string, string> = { ...BASE_HEADERS };',
    "  if (allowList.length === 0 || allowList.includes('*')) {",
    "    headers['Access-Control-Allow-Origin'] = '*';",
    '    return { allowed: true, headers };',
    '  }',
    "  headers['Vary'] = 'Origin';",
    "  const origin = request.headers.get('origin') ?? '';",
    '  if (!origin) return { allowed: true, headers }; // Allow CLI requests without Origin',
    "  const normalized = origin.replace(/\\/+$/, '').toLowerCase();",
    '  if (!allowList.some((o) => o.toLowerCase() === normalized)) {',
    '    return { allowed: false, headers };',
    '  }',
    "  headers['Access-Control-Allow-Origin'] = origin;",
    '  return { allowed: true, headers };',
    '}',
    '',
    'function decodeHeaderAlg(token: string): string {',
    "  const first = token.split('.')[0] ?? '';",
    "  if (!first) return '';",
    '  try {',
    "    const b64 = first.replace(/-/g, '+').replace(/_/g, '/');",
    "    const hdr = JSON.parse(atob(b64));",
    "    return typeof hdr?.alg === 'string' ? hdr.alg : '';",
    '  } catch {',
    "    return '';",
    '  }',
    '}',
    '',
    'export async function verifyMcpRequest(request: Request, env: Env = {}): Promise<Response | null> {',
    '  const cors = resolveCors(request, env);',
    '  if (!cors.allowed) {',
    "    return Response.json({ error: 'origin_not_allowed' }, { status: 403, headers: cors.headers });",
    '  }',
    "  if (request.method === 'OPTIONS') {",
    '    return new Response(null, { status: 204, headers: cors.headers });',
    '  }',
    "  const auth = request.headers.get('Authorization') ?? '';",
    "  if (!auth.startsWith('Bearer ')) {",
    "    return Response.json({ error: 'unauthorized' }, { status: 401, headers: { ...cors.headers, 'WWW-Authenticate': WWW_AUTH } });",
    '  }',
    '  const token = auth.slice(7).trim();',
    '  const alg = decodeHeaderAlg(token);',
    '  if (!ALLOWED_ALGS.includes(alg as typeof ALLOWED_ALGS[number])) { // Reject alg: none and HS256',
    "    return Response.json({ error: 'invalid_token_alg' }, { status: 401, headers: { ...cors.headers, 'WWW-Authenticate': WWW_AUTH } });",
    '  }',
    '  try {',
    '    const { payload } = await jwtVerify(token, JWKS, {',
    '      issuer: EXPECTED_ISSUER,',
    "      algorithms: ['RS256', 'ES256'],",
    '      clockTolerance: 0',
    '    });',
    '    const now = Math.floor(Date.now() / 1000);',
    "    if (typeof payload.exp !== 'number' || payload.exp <= now) {",
    "      return Response.json({ error: 'token_expired' }, { status: 401, headers: cors.headers });",
    '    }',
    "    if (payload.nbf !== undefined && (typeof payload.nbf !== 'number' || payload.nbf > now)) {",
    "      return Response.json({ error: 'token_not_yet_valid' }, { status: 401, headers: cors.headers });",
    '    }',
    '    const audMatch = Array.isArray(payload.aud)',
    '      ? payload.aud.includes(EXPECTED_RESOURCE)',
    '      : payload.aud === EXPECTED_RESOURCE;',
    '    if (!audMatch) {',
    "      return Response.json({ error: 'invalid_audience' }, { status: 401, headers: cors.headers });",
    '    }',
    '    const granted = new Set<string>([',
    "      ...(typeof payload.scope === 'string' ? payload.scope.split(/\\s+/) : []),",
    '      ...(Array.isArray(payload.scp) ? (payload.scp as string[]) : []),',
    '      ...(Array.isArray(payload.permissions) ? (payload.permissions as string[]) : [])',
    '    ].filter(Boolean));',
    '    if (REQUIRED_SCOPES.some((s) => !granted.has(s))) {',
    "      return Response.json({ error: 'insufficient_scope' }, { status: 403, headers: cors.headers });",
    '    }',
    '    return null; // Verified; proceed to MCP handler',
    '  } catch {',
    "    return Response.json({ error: 'invalid_token' }, { status: 401, headers: { ...cors.headers, 'WWW-Authenticate': WWW_AUTH } });",
    '  }',
    '}'
  ].join('\n');

  const fastapi = [
    '# FastAPI / Python — Asymmetric JWKS JWT verification (PyJWT)',
    'import base64',
    'import json',
    'import os',
    'import jwt',
    'from jwt import PyJWKClient',
    'from fastapi import Request',
    'from fastapi.responses import JSONResponse, Response',
    '',
    `EXPECTED_RESOURCE = ${resJson}  # Exact RFC 8707 aud (no trailing-slash ambiguity)`,
    `EXPECTED_ISSUER = ${issJson}`,
    `JWKS_CLIENT = PyJWKClient(${jwksJson})`,
    'ALLOWED_ALGS = ["RS256", "ES256"]  # Explicitly reject alg: none & HS256 symmetric confusion',
    `REQUIRED_SCOPES = ${scopesJson}`,
    `WWW_AUTH = ${wwwAuthJson}`,
    'ALLOWED_ORIGINS = [s.strip().rstrip("/") for s in os.environ.get("ALLOWED_ORIGINS", "").split(",") if s.strip()]',
    'BASE_HEADERS = {',
    '    "Cache-Control": "no-store",',
    '    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",',
    '    "Access-Control-Allow-Headers": "Authorization, Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id, Last-Event-ID",',
    '    "Access-Control-Expose-Headers": "Mcp-Session-Id, WWW-Authenticate, MCP-Protocol-Version",',
    '}',
    '',
    'def resolve_cors(origin: str):',
    '    headers = dict(BASE_HEADERS)',
    '    if not ALLOWED_ORIGINS or "*" in ALLOWED_ORIGINS:',
    '        headers["Access-Control-Allow-Origin"] = "*"',
    '        return True, headers',
    '    headers["Vary"] = "Origin"',
    '    if not origin:',
    '        return True, headers  # Allow CLI requests without Origin',
    '    normalized = origin.rstrip("/").lower()',
    '    if any(o.lower() == normalized for o in ALLOWED_ORIGINS):',
    '        headers["Access-Control-Allow-Origin"] = origin',
    '        return True, headers',
    '    return False, headers',
    '',
    'def decode_header_alg(token: str) -> str:',
    '    parts = token.split(".")',
    '    if not parts or not parts[0]:',
    '        return ""',
    '    try:',
    '        padded = parts[0] + "=" * (-len(parts[0]) % 4)',
    '        hdr = json.loads(base64.urlsafe_b64decode(padded).decode("utf-8"))',
    '        return hdr.get("alg", "") if isinstance(hdr.get("alg"), str) else ""',
    '    except Exception:',
    '        return ""',
    '',
    'async def verify_mcp_request(request: Request):',
    '    allowed, headers = resolve_cors(request.headers.get("origin", ""))',
    '    if not allowed:',
    '        return JSONResponse({"error": "origin_not_allowed"}, status_code=403, headers=headers)',
    '    if request.method == "OPTIONS":',
    '        return Response(status_code=204, headers=headers)',
    '    auth = request.headers.get("authorization", "")',
    '    if not auth.startswith("Bearer "):',
    '        return JSONResponse({"error": "unauthorized"}, status_code=401, headers={**headers, "WWW-Authenticate": WWW_AUTH})',
    '    token = auth[7:].strip()',
    '    alg = decode_header_alg(token)',
    '    if alg not in ALLOWED_ALGS:  # Reject alg: none and HS256',
    '        return JSONResponse({"error": "invalid_token_alg"}, status_code=401, headers={**headers, "WWW-Authenticate": WWW_AUTH})',
    '    try:',
    '        signing_key = JWKS_CLIENT.get_signing_key_from_jwt(token)',
    '        payload = jwt.decode(',
    '            token,',
    '            signing_key.key,',
    '            algorithms=["RS256", "ES256"],',
    '            issuer=EXPECTED_ISSUER,',
    '            options={"require": ["exp", "iss", "aud"], "verify_aud": False, "verify_exp": True, "verify_nbf": True},',
    '        )',
    '        aud = payload.get("aud")',
    '        aud_match = EXPECTED_RESOURCE in aud if isinstance(aud, list) else aud == EXPECTED_RESOURCE',
    '        if not aud_match:',
    '            return JSONResponse({"error": "invalid_audience"}, status_code=401, headers=headers)',
    '        granted = set()',
    '        if isinstance(payload.get("scope"), str):',
    '            granted.update(payload["scope"].split())',
    '        if isinstance(payload.get("scp"), list):',
    '            granted.update(s for s in payload["scp"] if isinstance(s, str))',
    '        if isinstance(payload.get("permissions"), list):',
    '            granted.update(s for s in payload["permissions"] if isinstance(s, str))',
    '        if any(s not in granted for s in REQUIRED_SCOPES):',
    '            return JSONResponse({"error": "insufficient_scope"}, status_code=403, headers=headers)',
    '        request.state.auth = payload',
    '        return None  # Verified; proceed to MCP handler',
    '    except Exception:',
    '        return JSONResponse({"error": "invalid_token"}, status_code=401, headers={**headers, "WWW-Authenticate": WWW_AUTH})'
  ].join('\n');

  return { express, cloudflare, fastapi };
}

function inspectMcpJwtPkce({
  token,
  expected_resource,
  expected_issuer,
  required_scope,
  code_verifier,
  expected_code_challenge,
  now_epoch
} = {}) {
  const assertOptionalString = (val, field, maxLen) => {
    if (val === undefined || val === null) return '';
    if (typeof val !== 'string') {
      throw new Error(`${field} must be a string when provided.`);
    }
    const trimmed = val.trim();
    if (trimmed.length > maxLen) {
      throw new Error(`${field} exceeds maximum length of ${maxLen} characters.`);
    }
    return trimmed;
  };

  let rawToken = assertOptionalString(token, 'token', 16000);
  if (/^bearer\s+/i.test(rawToken)) {
    rawToken = rawToken.replace(/^bearer\s+/i, '').trim();
  }
  const expResourceInput = assertOptionalString(expected_resource, 'expected_resource', 2000);
  const expIssuerInput = assertOptionalString(expected_issuer, 'expected_issuer', 2000);
  const reqScopeInput = assertOptionalString(required_scope, 'required_scope', 1000);
  const verifierInput = assertOptionalString(code_verifier, 'code_verifier', 1000);
  const expChallengeInput = assertOptionalString(expected_code_challenge, 'expected_code_challenge', 1000);

  let now = Math.floor(Date.now() / 1000);
  let usedExplicitNow = false;
  if (now_epoch !== undefined && now_epoch !== null) {
    if (typeof now_epoch !== 'number' || !Number.isFinite(now_epoch) || now_epoch < 0) {
      throw new Error('now_epoch must be a non-negative finite Unix timestamp (seconds) when provided.');
    }
    now = now_epoch;
    usedExplicitNow = true;
  }

  if (!rawToken && !verifierInput) {
    if (expChallengeInput) {
      throw new Error('code_verifier is required when expected_code_challenge is provided.');
    }
    throw new Error('Provide at least one of token or code_verifier.');
  }
  if (expChallengeInput && !verifierInput) {
    throw new Error('code_verifier is required when expected_code_challenge is provided.');
  }

  const checks = [];
  const warnings = [];
  let decoded_header = null;
  let decoded_payload = null;
  let rfc8707Score = 0;
  let rfc8707Total = 0;
  let grantedList = [];
  let reqScopes = reqScopeInput
    ? reqScopeInput.split(/[\s,]+/).map((s) => s.trim()).filter(Boolean)
    : [];

  if (rawToken) {
    if (/\s/.test(rawToken)) {
      throw new Error('Malformed JWT: token must not contain whitespace.');
    }
    const parts = rawToken.split('.');
    if (parts.length !== 3 || !parts[0] || !parts[1]) {
      throw new Error('Malformed JWT: expected 3 dot-separated Base64URL segments (header.payload.signature).');
    }
    decoded_header = decodeBase64UrlJson(parts[0], 'header');
    decoded_payload = decodeBase64UrlJson(parts[1], 'payload');
    const sigPart = parts[2];

    warnings.push('Offline Base64URL decode only: signature_verified is false. Verify the cryptographic signature against your authorization server JWKS before trusting claims in production.');

    // Check 1: Valid 3-segment JWT & alg != none
    const algRaw = typeof decoded_header.alg === 'string' ? decoded_header.alg.trim() : '';
    const algLower = algRaw.toLowerCase();
    const hasSig = sigPart.length > 0 && /^[A-Za-z0-9_-]+={0,2}$/.test(sigPart);
    const c1Pass = Boolean(algRaw) && algLower !== 'none' && hasSig;
    if (/^hs(256|384|512)$/i.test(algRaw)) {
      warnings.push(`Symmetric algorithm "${algRaw}" detected; prefer asymmetric RS256/ES256/EdDSA with JWKS discovery for RFC 9728 remote MCP servers.`);
    }
    if (!hasSig) {
      warnings.push('JWT signature segment is empty or contains invalid Base64URL characters.');
    }
    if (algLower === 'none') {
      warnings.push('Unsigned JWT (alg: "none") must always be rejected.');
    }
    checks.push({
      id: 'jwt_structure_and_alg',
      title: 'Valid 3-segment JWT & alg != none',
      passed: c1Pass,
      status: c1Pass ? 'pass' : 'fail',
      detail: c1Pass
        ? `Decoded 3-segment JWT with header alg="${algRaw}" (signature segment present; signature_verified: false).`
        : (!algRaw
            ? 'JWT header is missing an "alg" claim.'
            : (algLower === 'none'
                ? 'Insecure unsigned JWT detected (alg="none").'
                : 'JWT signature segment is missing or invalid Base64URL.')),
      fixHint: 'Reject alg="none" and empty signatures; require RS256/ES256/EdDSA verified via JWKS.'
    });

    // Check 2: Exact aud match vs canonical expected_resource (RFC 8707)
    const audRaw = decoded_payload.aud;
    const audList = typeof audRaw === 'string'
      ? (audRaw.trim() ? [audRaw.trim()] : [])
      : (Array.isArray(audRaw) ? audRaw.filter((a) => typeof a === 'string' && a.trim()).map((a) => a.trim()) : []);
    let c2Pass = false;
    let c2Detail = '';
    if (audList.length === 0) {
      c2Pass = false;
      c2Detail = 'Missing "aud" claim; RFC 8707 requires binding tokens to the canonical MCP resource URI.';
      warnings.push('Token has no "aud" claim (vulnerable to cross-service token passthrough).');
    } else if (expResourceInput) {
      const { canonical: canonicalExpected, hadTrailingSlash: expectedHadSlash } = canonicalizeResourceForCompare(expResourceInput);
      if (expectedHadSlash) {
        warnings.push(`expected_resource "${expResourceInput}" ends with a trailing slash; RFC 9728 / RFC 8707 canonical resource IDs should omit trailing slashes on paths ("${canonicalExpected}").`);
      }
      const exactMatch = audList.some((a) => a === canonicalExpected);
      const trailingSlashMismatch = !exactMatch && audList.some((a) => {
        const norm = canonicalizeResourceForCompare(a);
        return norm.canonical === canonicalExpected && a !== canonicalExpected;
      });
      if (exactMatch) {
        c2Pass = true;
        c2Detail = `Exact aud match for canonical expected_resource "${canonicalExpected}".`;
        if (audList.length > 1) {
          warnings.push(`Multi-audience token (${audList.length} values in aud); ensure downstream services reject token passthrough.`);
        }
      } else if (trailingSlashMismatch) {
        c2Pass = false;
        const offending = audList.find((a) => canonicalizeResourceForCompare(a).canonical === canonicalExpected);
        c2Detail = `Trailing-slash aud mismatch: token aud "${offending}" does not exactly match canonical expected_resource "${canonicalExpected}".`;
        warnings.push(`Trailing-slash mismatch between aud ("${offending}") and canonical expected_resource ("${canonicalExpected}").`);
      } else {
        c2Pass = false;
        c2Detail = `Token passthrough / wrong audience detected: token aud ${JSON.stringify(audList)} does not match canonical expected_resource "${canonicalExpected}".`;
        warnings.push(`Wrong audience (potential token passthrough): expected "${canonicalExpected}", got ${JSON.stringify(audList)}.`);
      }
    } else {
      const slashAud = audList.find((a) => {
        try {
          const u = new URL(a);
          return u.pathname.length > 1 && u.pathname.endsWith('/');
        } catch {
          return false;
        }
      });
      if (slashAud) {
        c2Pass = false;
        c2Detail = `aud "${slashAud}" has a non-root trailing slash; canonical RFC 8707 resource URIs must match without trailing slash.`;
        warnings.push(`aud "${slashAud}" ends with a trailing slash.`);
      } else {
        c2Pass = true;
        c2Detail = `Present aud claim ${JSON.stringify(audList)} (pass expected_resource to enforce exact RFC 8707 binding).`;
        warnings.push('expected_resource omitted; aud presence checked but exact RFC 8707 audience binding was not enforced.');
      }
    }
    checks.push({
      id: 'aud_matches_resource',
      title: 'Exact aud match vs canonical expected_resource (RFC 8707)',
      passed: c2Pass,
      status: c2Pass ? 'pass' : 'fail',
      detail: c2Detail,
      fixHint: 'Bind access tokens to the exact canonical MCP resource URL (no trailing slash, no query/fragment) via RFC 8707 resource parameter.'
    });

    // Check 3: iss match vs expected_issuer
    const iss = typeof decoded_payload.iss === 'string' ? decoded_payload.iss.trim() : '';
    let c3Pass = false;
    let c3Detail = '';
    if (!iss) {
      c3Pass = false;
      c3Detail = 'Missing "iss" claim in JWT payload.';
    } else if (expIssuerInput) {
      if (iss === expIssuerInput) {
        c3Pass = true;
        c3Detail = `Issuer matches expected_issuer "${expIssuerInput}".`;
      } else {
        c3Pass = false;
        const issNoSlash = iss.replace(/\/+$/, '');
        const expNoSlash = expIssuerInput.replace(/\/+$/, '');
        if (issNoSlash === expNoSlash) {
          c3Detail = `Trailing-slash issuer mismatch: token iss "${iss}" vs expected_issuer "${expIssuerInput}".`;
          warnings.push(`Trailing-slash mismatch in iss ("${iss}" vs "${expIssuerInput}"). Auth0 and several IdPs include a trailing slash in iss.`);
        } else {
          c3Detail = `Issuer mismatch: token iss "${iss}" does not match expected_issuer "${expIssuerInput}".`;
        }
      }
    } else {
      c3Pass = /^https:\/\//i.test(iss);
      c3Detail = c3Pass
        ? `Present HTTPS iss "${iss}" (pass expected_issuer for exact allowlist verification).`
        : `Issuer "${iss}" is not an https:// URI.`;
      if (c3Pass) {
        warnings.push('expected_issuer omitted; verified HTTPS scheme only.');
      }
    }
    checks.push({
      id: 'iss_matches_expected',
      title: 'Issuer (iss) matches expected_issuer',
      passed: c3Pass,
      status: c3Pass ? 'pass' : 'fail',
      detail: c3Detail,
      fixHint: 'Require exact string equality between token iss and authorization_servers[0] from RFC 9728 PRM metadata.'
    });

    // Check 4: exp not expired
    const expVal = decoded_payload.exp;
    let c4Pass = false;
    let c4Detail = '';
    const refLabel = usedExplicitNow ? `now_epoch ${now}` : `current time ${now}`;
    if (typeof expVal !== 'number' || !Number.isFinite(expVal)) {
      c4Pass = false;
      c4Detail = 'Missing or non-numeric "exp" claim.';
    } else if (expVal <= now) {
      c4Pass = false;
      const delta = Math.round(now - expVal);
      c4Detail = `Token expired at ${new Date(expVal * 1000).toISOString()} (${delta}s before ${refLabel}).`;
    } else {
      c4Pass = true;
      const delta = Math.round(expVal - now);
      c4Detail = `Token valid for ${delta}s until ${new Date(expVal * 1000).toISOString()} (vs ${refLabel}).`;
    }
    checks.push({
      id: 'exp_not_expired',
      title: 'Expiration (exp) not expired',
      passed: c4Pass,
      status: c4Pass ? 'pass' : 'fail',
      detail: c4Detail,
      fixHint: 'Reject tokens without a numeric exp claim or with exp <= current Unix epoch seconds.'
    });

    // Check 5: nbf valid (if present)
    const nbfVal = decoded_payload.nbf;
    let c5Pass = false;
    let c5Detail = '';
    if (nbfVal === undefined) {
      c5Pass = true;
      c5Detail = 'No "nbf" claim present (optional under RFC 7519).';
    } else if (typeof nbfVal !== 'number' || !Number.isFinite(nbfVal)) {
      c5Pass = false;
      c5Detail = 'Invalid non-numeric "nbf" claim.';
    } else if (nbfVal > now) {
      c5Pass = false;
      const delta = Math.round(nbfVal - now);
      c5Detail = `Token is not yet valid; "nbf" (${new Date(nbfVal * 1000).toISOString()}) is ${delta}s ahead of ${refLabel}.`;
    } else {
      c5Pass = true;
      c5Detail = `"nbf" (${new Date(nbfVal * 1000).toISOString()}) is satisfied vs ${refLabel}.`;
    }
    checks.push({
      id: 'nbf_valid',
      title: 'Not-before (nbf) valid if present',
      passed: c5Pass,
      status: c5Pass ? 'pass' : 'fail',
      detail: c5Detail,
      fixHint: 'Ensure server clocks are NTP-synced and reject tokens whose nbf timestamp is in the future.'
    });

    // Check 6: required_scope present in scope / scp / permissions
    const grantedSet = new Set();
    const collectScopes = (claimVal) => {
      if (typeof claimVal === 'string') {
        claimVal.split(/[\s,]+/).map((s) => s.trim()).filter(Boolean).forEach((s) => grantedSet.add(s));
      } else if (Array.isArray(claimVal)) {
        claimVal.forEach((s) => {
          if (typeof s === 'string' && s.trim()) grantedSet.add(s.trim());
        });
      }
    };
    collectScopes(decoded_payload.scope);
    collectScopes(decoded_payload.scp);
    collectScopes(decoded_payload.permissions);

    grantedList = Array.from(grantedSet);
    reqScopes = reqScopeInput
      ? reqScopeInput.split(/[\s,]+/).map((s) => s.trim()).filter(Boolean)
      : [];
    let c6Pass = false;
    let c6Detail = '';
    if (reqScopes.length > 0) {
      const missing = reqScopes.filter((s) => !grantedSet.has(s));
      if (missing.length === 0) {
        c6Pass = true;
        c6Detail = `Required scope(s) satisfied: ${reqScopes.join(', ')} (granted: ${grantedList.join(', ')}).`;
      } else {
        c6Pass = false;
        c6Detail = `Missing required scope(s): ${missing.join(', ')}. Granted: ${grantedList.length ? grantedList.join(', ') : '(none)'}.`;
      }
    } else if (grantedList.length > 0) {
      c6Pass = true;
      c6Detail = `No required_scope specified; found ${grantedList.length} granted scope(s): ${grantedList.join(', ')}.`;
    } else {
      c6Pass = false;
      c6Detail = 'No scopes found in "scope", "scp", or "permissions" claims.';
    }
    checks.push({
      id: 'required_scope_present',
      title: 'Required scope present in scope / scp / permissions',
      passed: c6Pass,
      status: c6Pass ? 'pass' : 'fail',
      detail: c6Detail,
      fixHint: 'Include required MCP scopes (e.g. mcp:tools:read) in scope, scp, or permissions and enforce least privilege.'
    });

    rfc8707Score = checks.filter((c) => c.passed).length;
    rfc8707Total = 6;
  }

  let pkce = null;
  if (verifierInput) {
    const rfc7636_length_ok = verifierInput.length >= 43 && verifierInput.length <= 128;
    const rfc7636_charset_ok = /^[A-Za-z0-9\-._~]+$/.test(verifierInput);
    const derived_code_challenge = crypto.createHash('sha256').update(verifierInput, 'utf8').digest('base64url');
    let match = null;
    if (expChallengeInput) {
      const aBuf = Buffer.from(derived_code_challenge, 'utf8');
      const bBuf = Buffer.from(expChallengeInput, 'utf8');
      match = aBuf.length === bBuf.length && crypto.timingSafeEqual(aBuf, bBuf);
    }
    if (!rfc7636_length_ok) {
      warnings.push(`PKCE code_verifier length ${verifierInput.length} is outside RFC 7636 bounds (43-128 characters).`);
    }
    if (!rfc7636_charset_ok) {
      warnings.push('PKCE code_verifier contains characters outside the RFC 7636 unreserved set [A-Za-z0-9-._~].');
    }
    if (match === false) {
      warnings.push(`PKCE S256 mismatch: derived "${derived_code_challenge}" does not equal expected "${expChallengeInput}".`);
    }
    pkce = {
      method: 'S256',
      code_verifier_length: verifierInput.length,
      rfc7636_length_ok,
      rfc7636_charset_ok,
      derived_code_challenge,
      expected_code_challenge: expChallengeInput || null,
      match
    };

    const verifierOk = rfc7636_length_ok && rfc7636_charset_ok;
    checks.push({
      id: 'pkce_rfc7636_verifier',
      title: 'PKCE code_verifier RFC 7636 length & charset',
      passed: verifierOk,
      status: verifierOk ? 'pass' : 'fail',
      detail: verifierOk
        ? `code_verifier length ${verifierInput.length} (43-128) uses valid RFC 7636 unreserved characters.`
        : `code_verifier failed RFC 7636 check (length=${verifierInput.length}, length_ok=${rfc7636_length_ok}, charset_ok=${rfc7636_charset_ok}).`,
      fixHint: 'Generate a 43-128 char cryptographically random verifier using only [A-Z][a-z][0-9]-._~.'
    });

    if (expChallengeInput) {
      checks.push({
        id: 'pkce_s256_match',
        title: 'PKCE S256 challenge matches derived SHA-256',
        passed: match === true,
        status: match === true ? 'pass' : 'fail',
        detail: match === true
          ? `BASE64URL(SHA256(code_verifier)) matches expected_code_challenge (${derived_code_challenge}).`
          : `Mismatch: derived "${derived_code_challenge}" vs expected "${expChallengeInput}".`,
        fixHint: 'Compute code_challenge = BASE64URL(SHA256(ASCII(code_verifier))) with no "=" padding and reject plain PKCE.'
      });
    }
  }

  const score = checks.filter((c) => c.passed).length;
  const total = checks.length;
  const criticalFail = checks.some((c) => !c.passed && [
    'jwt_structure_and_alg',
    'aud_matches_resource',
    'exp_not_expired',
    'nbf_valid',
    'pkce_s256_match'
  ].includes(c.id));
  const verdict = score === total ? 'PASS' : (criticalFail ? 'FAIL' : 'WARN');
  const mode = rawToken && verifierInput ? 'combined' : (rawToken ? 'jwt_only' : 'pkce_only');

  const overbroadScopes = grantedList.filter((s) => {
    const lower = s.toLowerCase();
    return lower === '*' || lower.includes('*') || lower === 'admin:all';
  });
  const expNum = decoded_payload && typeof decoded_payload.exp === 'number' && Number.isFinite(decoded_payload.exp)
    ? decoded_payload.exp
    : null;
  const iatNum = decoded_payload && typeof decoded_payload.iat === 'number' && Number.isFinite(decoded_payload.iat)
    ? decoded_payload.iat
    : null;
  const hasBothTimes = expNum !== null && iatNum !== null;
  const ttlSeconds = hasBothTimes ? Math.round(expNum - iatNum) : null;
  const isLongLived = hasBothTimes && (expNum - iatNum) > 3600;
  const sensitiveKeys = decoded_payload && typeof decoded_payload === 'object' && !Array.isArray(decoded_payload)
    ? Object.keys(decoded_payload).filter((k) => SENSITIVE_JWT_KEY_RE.test(k))
    : [];

  const ssrfSurfaces = [];
  if (decoded_header && typeof decoded_header === 'object' && !Array.isArray(decoded_header)) {
    if (typeof decoded_header.jku === 'string' && decoded_header.jku.trim()) {
      ssrfSurfaces.push({ surface: 'JWT.header.jku', url: decoded_header.jku });
    }
    if (typeof decoded_header.x5u === 'string' && decoded_header.x5u.trim()) {
      ssrfSurfaces.push({ surface: 'JWT.header.x5u', url: decoded_header.x5u });
    }
  }
  if (decoded_payload && typeof decoded_payload === 'object' && !Array.isArray(decoded_payload)) {
    if (typeof decoded_payload.iss === 'string' && decoded_payload.iss.trim()) {
      ssrfSurfaces.push({ surface: 'JWT.payload.iss', url: decoded_payload.iss });
    }
    if (typeof decoded_payload.aud === 'string' && decoded_payload.aud.trim()) {
      ssrfSurfaces.push({ surface: 'JWT.payload.aud', url: decoded_payload.aud });
    } else if (Array.isArray(decoded_payload.aud)) {
      for (let i = 0; i < decoded_payload.aud.length; i += 1) {
        const entry = decoded_payload.aud[i];
        if (typeof entry === 'string' && entry.trim()) {
          ssrfSurfaces.push({ surface: `JWT.payload.aud[${i}]`, url: entry });
        }
      }
    }
  }
  if (expResourceInput) {
    ssrfSurfaces.push({ surface: 'expected_resource', url: expResourceInput });
  }
  if (expIssuerInput) {
    ssrfSurfaces.push({ surface: 'expected_issuer', url: expIssuerInput });
  }
  const ssrfMetadataCheck = evaluateSsrfMetadataTargetAdvisory({ extraSurfaces: ssrfSurfaces });

  const advisoryChecks = [
    {
      id: 'OVERBROAD_SCOPE_WILDCARD',
      title: 'Overbroad wildcard or admin:all scope in access token',
      status: overbroadScopes.length > 0 ? 'FAIL' : 'PASS',
      severity: 'high',
      count: overbroadScopes.length,
      detail: overbroadScopes.length > 0
        ? `Overbroad scope(s) granted: ${overbroadScopes.join(', ')}. Avoid wildcard (*) and admin:all scopes on MCP access tokens.`
        : 'No wildcard (*) or admin:all scopes detected.',
      remediation: overbroadScopes.length > 0
        ? 'Replace wildcard/admin:all scopes with least-privilege, action-scoped permissions (e.g. mcp:tools:read).'
        : null,
      findings: overbroadScopes
    },
    {
      id: 'LONG_LIVED_ACCESS_TOKEN',
      title: 'Long-lived access token TTL (> 3600s)',
      status: !hasBothTimes ? 'SKIP' : (isLongLived ? 'FAIL' : 'PASS'),
      severity: 'medium',
      ttlSeconds,
      maxRecommendedSeconds: 3600,
      detail: !hasBothTimes
        ? 'Skipped: numeric iat and exp claims are both required to compute token lifetime.'
        : (isLongLived
            ? `Token lifetime (exp - iat) is ${ttlSeconds}s, exceeding the 3600s (1 hour) maximum recommendation.`
            : `Token lifetime (exp - iat) is ${ttlSeconds}s (<= 3600s).`),
      remediation: isLongLived
        ? 'Issue short-lived access tokens (<= 3600s / 1 hour) and use refresh token rotation for long sessions.'
        : null
    },
    {
      id: 'SENSITIVE_PII_IN_JWT_PAYLOAD',
      title: 'Sensitive secret or PII key in JWT payload',
      status: sensitiveKeys.length > 0 ? 'FAIL' : 'PASS',
      severity: 'high',
      count: sensitiveKeys.length,
      detail: sensitiveKeys.length > 0
        ? `Sensitive key(s) detected in JWT payload: ${sensitiveKeys.join(', ')}. JWT payloads are Base64URL-encoded, not encrypted.`
        : 'No sensitive secret or PII keys detected in JWT payload.',
      remediation: sensitiveKeys.length > 0
        ? 'Remove password, secret, API key, private key, SSN, credit card, or CVV claims from JWT payloads; keep only opaque identifiers and minimal scopes.'
        : null,
      findings: sensitiveKeys
    },
    ssrfMetadataCheck
  ];
  const advisoryWarnings = advisoryChecks.filter((c) => c.status === 'FAIL');

  const payloadAud = decoded_payload?.aud;
  const fallbackAud = typeof payloadAud === 'string' && payloadAud.trim()
    ? payloadAud.trim()
    : (Array.isArray(payloadAud) ? (payloadAud.find((a) => typeof a === 'string' && a.trim()) || '').trim() : '');
  const snippetResource = expResourceInput || fallbackAud || 'https://your-mcp-server.example.com/mcp';
  const payloadIss = typeof decoded_payload?.iss === 'string' && decoded_payload.iss.trim()
    ? decoded_payload.iss.trim()
    : '';
  const snippetIssuer = expIssuerInput || payloadIss || 'https://auth.example.com';
  const verification_snippets = buildJwtVerificationSnippets({
    resource: snippetResource,
    issuer: snippetIssuer,
    requiredScopes: reqScopes
  });

  return {
    score,
    total,
    verdict,
    signature_verified: false,
    decoded_header,
    decoded_payload,
    checks,
    advisoryChecks,
    advisoryWarnings,
    verification_snippets,
    pkce,
    warnings,
    summary: {
      message: mode === 'pkce_only'
        ? `${score}/${total} PKCE S256 check(s) passed${pkce?.match === true ? ' (challenge MATCH)' : (pkce?.match === false ? ' (challenge MISMATCH)' : '')}.`
        : `${score}/${total} JWT/PKCE checks passed (${verdict}; RFC 8707 ${rfc8707Score}/${rfc8707Total}; signature_verified: false).`,
      mode,
      rfc8707_score: rfc8707Score,
      rfc8707_total: rfc8707Total,
      pkce_match: pkce ? pkce.match : null,
      signature_verified: false,
      checked_at_epoch: now,
      warningCount: warnings.length
    }
  };
}

function maskSecretPreview(val) {
  const s = String(val ?? '').trim();
  if (!s) return '<empty>';
  if (/^\$\{[A-Z0-9_]+\}$/i.test(s) || /^\$[A-Z0-9_]+$/i.test(s) || /^<[A-Za-z0-9_.-]+>$/.test(s)) {
    return s;
  }
  if (s.length <= 6) return '***';
  return `${s.slice(0, 4)}***${s.slice(-2)}`;
}

function convertMcpStdioToHttp({ config_json, target_url, idp_preset, server_stack, issuer_url }) {
  if (typeof config_json !== 'string' || !config_json.trim()) {
    throw new Error('config_json is required and must be a non-empty JSON string containing mcpServers.');
  }
  const rawConfig = config_json.trim();
  if (rawConfig.length > 100000) {
    throw new Error('config_json exceeds maximum length of 100000 characters.');
  }
  let parsed;
  try {
    parsed = JSON.parse(rawConfig);
  } catch (err) {
    throw new Error(`config_json is not valid JSON: ${err.message}`);
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('config_json must parse to a JSON object with a "mcpServers" object.');
  }
  if (!parsed.mcpServers || typeof parsed.mcpServers !== 'object' || Array.isArray(parsed.mcpServers)) {
    throw new Error('config_json is missing a valid "mcpServers" object.');
  }
  const serverEntries = Object.entries(parsed.mcpServers).filter(
    ([name, cfg]) => typeof name === 'string' && name.trim().length > 0 && cfg && typeof cfg === 'object' && !Array.isArray(cfg)
  );
  if (serverEntries.length === 0) {
    throw new Error('config_json "mcpServers" object must contain at least one server definition.');
  }

  let resolvedPreset = 'auth0';
  if (idp_preset !== undefined && idp_preset !== null && String(idp_preset).trim() !== '') {
    const candidate = String(idp_preset).trim().toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(RFC9728_IDP_PRESETS, candidate)) {
      throw new Error(`Invalid idp_preset "${idp_preset}". Must be one of: auth0, workos, entra, okta, custom.`);
    }
    resolvedPreset = candidate;
  }

  let resolvedStack = 'express';
  if (server_stack !== undefined && server_stack !== null && String(server_stack).trim() !== '') {
    const candidate = String(server_stack).trim().toLowerCase();
    if (!['express', 'cloudflare', 'fastapi'].includes(candidate)) {
      throw new Error(`Invalid server_stack "${server_stack}". Must be one of: express, cloudflare, fastapi.`);
    }
    resolvedStack = candidate;
  }

  const preset = RFC9728_IDP_PRESETS[resolvedPreset];
  const issuerUrl = preset.issuer || 'https://auth.example.com';

  // Target URL canonicalization & warnings
  const rawUrlInput = typeof target_url === 'string' && target_url.trim()
    ? target_url.trim()
    : 'https://mcp.example.com/mcp';
  if (rawUrlInput.length > 2000) {
    throw new Error('target_url exceeds maximum length of 2000 characters.');
  }
  let parsedUrl;
  try {
    parsedUrl = new URL(rawUrlInput);
  } catch {
    const zoneMatch = rawUrlInput.match(/^(https?):\/\/(\[[0-9a-f:.]+%(?:25)?[a-z0-9_.-]+\](?::\d+)?)(\/[^?#]*)?(\?[^#]*)?(#.*)?$/i);
    if (zoneMatch) {
      const proto = `${zoneMatch[1].toLowerCase()}:`;
      parsedUrl = {
        protocol: proto,
        origin: `${proto}//${zoneMatch[2]}`,
        hostname: zoneMatch[2].replace(/:\d+$/, ''),
        pathname: zoneMatch[3] || '/',
        search: zoneMatch[4] || '',
        hash: zoneMatch[5] || ''
      };
    } else {
      throw new Error(`target_url "${rawUrlInput}" is not a valid URL.`);
    }
  }

  const url_warnings = [];
  const isHttp = parsedUrl.protocol === 'http:';
  const isHttps = parsedUrl.protocol === 'https:';
  const isLocalhost = ['localhost', '127.0.0.1', '[::1]'].includes(parsedUrl.hostname.toLowerCase());
  if (!isHttps && !isHttp) {
    throw new Error(`target_url protocol "${parsedUrl.protocol}" must be https: (or http: for local inspection).`);
  }
  if (isHttp) {
    url_warnings.push(
      isLocalhost
        ? 'target_url uses plain http:// (acceptable only for localhost dev; production remote MCP requires https://).'
        : 'target_url uses insecure http:// — remote Streamable HTTP MCP with OAuth 2.1 requires https://.'
    );
  }
  const hadTrailingSlash = parsedUrl.pathname.length > 1 && parsedUrl.pathname.endsWith('/');
  const isRootSlash = parsedUrl.pathname === '/' && rawUrlInput.endsWith('/');
  if (hadTrailingSlash || isRootSlash) {
    url_warnings.push(
      'target_url has a trailing slash "/" — strip it so canonical resource URI matches RFC 8707 JWT aud exactly and avoid HTTP 308 redirect failures.'
    );
  }
  if (parsedUrl.search) {
    url_warnings.push('target_url contains a query string — stripped from canonical_url for RFC 8707/9728 resource matching.');
  }
  if (parsedUrl.hash) {
    url_warnings.push('target_url contains a URL fragment (#...) — stripped from canonical_url per RFC 8707.');
  }
  const cleanPath = parsedUrl.pathname.replace(/\/+$/, '');
  const canonical_url = `${parsedUrl.origin}${cleanPath}`;
  const canonicalPath = cleanPath || '/mcp';
  const prmUrl = `${parsedUrl.origin}/.well-known/oauth-protected-resource`;

  // Secret & inline CLI credential scanners
  const EXACT_SECRET_KEYS = new Set([
    'STRIPE_API_KEY',
    'GITHUB_TOKEN',
    'DATABASE_URL',
    'OPENAI_API_KEY',
    'ANTHROPIC_API_KEY',
    'AWS_SECRET_ACCESS_KEY'
  ]);
  const SECRET_KEY_SUFFIX_RE = /(?:_SECRET|_TOKEN|_KEY|_PASSWORD|_DSN)$/i;
  const SECRET_VALUE_RE = /\b(?:sk_live_[A-Za-z0-9]{6,}|sk_test_[A-Za-z0-9]{6,}|sk-[A-Za-z0-9_-]{12,}|ghp_[A-Za-z0-9]{12,}|github_pat_[A-Za-z0-9_]{12,}|AKIA[0-9A-Z]{16}|xoxb-[A-Za-z0-9-]{8,}|AIza[A-Za-z0-9_-]{16,})\b|(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis):\/\/[^:\s/]+:[^@\s]+@/i;
  const INLINE_FLAG_RE = /^(--(?:api[-_]?key|token|access[-_]?token|auth[-_]?token|secret|client[-_]?secret|password|pass|bearer|key|dsn|database[-_]?url)|-[kpt])(?:=(.+))?$/i;
  const AUTH_HEADER_ARG_RE = /authorization\s*:\s*bearer\s+\S+/i;

  const isPlaceholderValue = (val) => {
    const s = String(val ?? '').trim();
    if (!s) return true;
    return /^\$\{[^}]+\}$/.test(s) || /^\$[A-Z_][A-Z0-9_]*$/.test(s) || /^<[^>]+>$/.test(s) || /^process\.env\.[A-Z0-9_]+$/i.test(s);
  };

  const flagged_secrets = [];
  const inline_arg_risks = [];
  const discoveredEnvKeys = new Set();

  for (const [serverName, cfg] of serverEntries) {
    if (cfg.env && typeof cfg.env === 'object' && !Array.isArray(cfg.env)) {
      for (const [envKey, envVal] of Object.entries(cfg.env)) {
        const upperKey = envKey.toUpperCase();
        const valStr = String(envVal ?? '');
        const keyMatched = EXACT_SECRET_KEYS.has(upperKey) || SECRET_KEY_SUFFIX_RE.test(upperKey);
        const valMatched = SECRET_VALUE_RE.test(valStr);
        if (keyMatched || valMatched) {
          const placeholder = isPlaceholderValue(valStr);
          discoveredEnvKeys.add(upperKey);
          flagged_secrets.push({
            server: serverName,
            env_key: envKey,
            severity: placeholder ? 'medium' : 'critical',
            is_placeholder: placeholder,
            reason: keyMatched
              ? `Static credential env key "${envKey}" found in client stdio config — move to server-side secrets.`
              : `Value under env key "${envKey}" matches a credential/secret pattern — move to server-side secrets.`,
            masked_preview: maskSecretPreview(valStr)
          });
        }
      }
    }

    if (Array.isArray(cfg.args)) {
      for (let i = 0; i < cfg.args.length; i += 1) {
        const arg = String(cfg.args[i] ?? '');
        const flagMatch = arg.match(INLINE_FLAG_RE);
        if (flagMatch) {
          const flag = flagMatch[1];
          const inlineVal = flagMatch[2] !== undefined ? flagMatch[2] : (i + 1 < cfg.args.length ? String(cfg.args[i + 1] ?? '') : '');
          inline_arg_risks.push({
            server: serverName,
            flag,
            arg_index: i,
            severity: 'high',
            reason: `Inline CLI credential flag "${flag}" leaks secrets via process listings (ps), shell history, and client JSON configs.`,
            masked_arg: flagMatch[2] !== undefined
              ? `${flag}=${maskSecretPreview(inlineVal)}`
              : `${flag} ${maskSecretPreview(inlineVal)}`
          });
          if (flagMatch[2] === undefined && i + 1 < cfg.args.length) {
            i += 1;
          }
          continue;
        }
        if (AUTH_HEADER_ARG_RE.test(arg) || SECRET_VALUE_RE.test(arg)) {
          inline_arg_risks.push({
            server: serverName,
            flag: 'inline_credential',
            arg_index: i,
            severity: 'critical',
            reason: 'Embedded credential/DSN/Bearer token literal detected in stdio CLI args.',
            masked_arg: maskSecretPreview(arg)
          });
        }
      }
    }
  }

  // Build remote client configurations for all migrated servers
  const claudeCodeServers = {};
  const cursorServers = {};
  const desktopRemoteServers = {};
  const vscodeServers = {};
  for (const [serverName] of serverEntries) {
    claudeCodeServers[serverName] = { type: 'http', url: canonical_url };
    cursorServers[serverName] = {
      url: canonical_url,
      headers: { Accept: 'application/json, text/event-stream' }
    };
    desktopRemoteServers[serverName] = {
      command: 'npx',
      args: ['-y', 'mcp-remote', canonical_url]
    };
    vscodeServers[serverName] = { type: 'http', url: canonical_url };
  }
  const client_configs = {
    claude_code: { mcpServers: claudeCodeServers },
    cursor: { mcpServers: cursorServers },
    claude_desktop_mcp_remote: { mcpServers: desktopRemoteServers },
    vscode_copilot: { servers: vscodeServers }
  };

  // Server-side secret references (safe names only)
  const envKeyList = Array.from(discoveredEnvKeys);
  const scopesList = preset.scopes.slice();
  const prmObj = {
    resource: canonical_url,
    authorization_servers: [issuerUrl],
    scopes_supported: scopesList,
    bearer_methods_supported: ['header']
  };
  const wwwAuthHeader = `Bearer resource_metadata="${prmUrl}", scope="${scopesList.slice(0, 2).join(' ')}"`;

  const canonicalSlashPath = `${canonicalPath}/`;
  const canonicalPathJson = JSON.stringify(canonicalPath);
  const canonicalSlashPathJson = JSON.stringify(canonicalSlashPath);

  let server_snippet = '';
  if (resolvedStack === 'express') {
    const envLines = envKeyList.length
      ? envKeyList.map((k) => `const ${k} = process.env.${k}; // server-side secret only`).join('\n')
      : '// No static secret keys detected — bind upstream credentials via process.env.<NAME>';
    server_snippet = [
      `// Express (Node 22) Streamable HTTP MCP + RFC 9728 (${resolvedPreset})`,
      `import express from 'express';`,
      `const app = express();`,
      `const RESOURCE = ${JSON.stringify(canonical_url)};`,
      `const PRM = ${JSON.stringify(prmObj, null, 2)};`,
      `const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '')`,
      `  .split(',')`,
      `  .map((s) => s.trim().replace(/\\/+$/, ''))`,
      `  .filter(Boolean);`,
      envLines,
      '',
      `app.use((req, res, next) => {`,
      `  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');`,
      `  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id, Last-Event-ID');`,
      `  res.setHeader('Access-Control-Expose-Headers', 'Mcp-Session-Id, WWW-Authenticate');`,
      `  const origin = req.headers.origin || '';`,
      `  const allowAll = ALLOWED_ORIGINS.length === 0 || ALLOWED_ORIGINS.includes('*');`,
      `  if (allowAll) {`,
      `    res.setHeader('Access-Control-Allow-Origin', '*');`,
      `  } else {`,
      `    res.setHeader('Vary', 'Origin');`,
      `    if (origin) {`,
      `      const normalized = origin.replace(/\\/+$/, '').toLowerCase();`,
      `      if (!ALLOWED_ORIGINS.some((o) => o.toLowerCase() === normalized)) {`,
      `        return res.status(403).json({ error: 'origin_not_allowed' });`,
      `      }`,
      `      res.setHeader('Access-Control-Allow-Origin', origin);`,
      `    }`,
      `  }`,
      `  if (req.method === 'OPTIONS') return res.status(204).end();`,
      `  next();`,
      `});`,
      '',
      `app.get('/.well-known/oauth-protected-resource', (_req, res) => res.json(PRM));`,
      `app.all(${canonicalSlashPathJson}, (req, res) => {`,
      `  const qIdx = req.originalUrl.indexOf('?');`,
      `  const search = qIdx >= 0 ? req.originalUrl.slice(qIdx) : '';`,
      `  return res.redirect(308, ${canonicalPathJson} + search);`,
      `});`,
      `app.post(${canonicalPathJson}, (req, res) => {`,
      `  if (!req.headers.authorization?.startsWith('Bearer ')) {`,
      `    res.setHeader('WWW-Authenticate', ${JSON.stringify(wwwAuthHeader)});`,
      `    return res.status(401).json({ error: 'unauthorized' });`,
      `  }`,
      `  // Verify JWT signature (JWKS), iss === ${JSON.stringify(issuerUrl)}, aud === RESOURCE (RFC 8707), exp, and scope`,
      `  res.status(200).json({ jsonrpc: '2.0', id: req.body?.id ?? null, result: { ok: true } });`,
      `});`
    ].join('\n');
  } else if (resolvedStack === 'cloudflare') {
    const envLines = envKeyList.length
      ? envKeyList.map((k) => `// wrangler secret put ${k}  (read via env.${k})`).join('\n')
      : '// Bind upstream secrets with: wrangler secret put <SECRET_NAME>';
    server_snippet = [
      `// Cloudflare Worker Streamable HTTP MCP + RFC 9728 (${resolvedPreset})`,
      envLines,
      `// Optional env.ALLOWED_ORIGINS (comma-separated allowlist; unset = '*')`,
      `const RESOURCE = ${JSON.stringify(canonical_url)};`,
      `const PRM = ${JSON.stringify(prmObj, null, 2)};`,
      `const BASE_CORS_HEADERS = {`,
      `  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',`,
      `  'Access-Control-Allow-Headers': 'Authorization, Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id, Last-Event-ID',`,
      `  'Access-Control-Expose-Headers': 'Mcp-Session-Id, WWW-Authenticate'`,
      `};`,
      '',
      `function resolveCors(request, env = {}) {`,
      `  const allowList = (env.ALLOWED_ORIGINS ?? '').split(',').map((s) => s.trim().replace(/\\/+$/, '')).filter(Boolean);`,
      `  const headers = { ...BASE_CORS_HEADERS };`,
      `  if (allowList.length === 0 || allowList.includes('*')) {`,
      `    headers['Access-Control-Allow-Origin'] = '*';`,
      `    return { allowed: true, headers };`,
      `  }`,
      `  headers['Vary'] = 'Origin';`,
      `  const origin = request.headers.get('origin') ?? '';`,
      `  if (!origin) return { allowed: true, headers }; // Allow non-browser CLI requests without Origin`,
      `  if (!allowList.some((o) => o.toLowerCase() === origin.replace(/\\/+$/, '').toLowerCase())) {`,
      `    return { allowed: false, headers };`,
      `  }`,
      `  headers['Access-Control-Allow-Origin'] = origin;`,
      `  return { allowed: true, headers };`,
      `}`,
      '',
      `export default {`,
      `  async fetch(request, env) {`,
      `    const url = new URL(request.url);`,
      `    const cors = resolveCors(request, env);`,
      `    if (!cors.allowed) {`,
      `      return Response.json({ error: 'origin_not_allowed' }, { status: 403, headers: cors.headers });`,
      `    }`,
      `    if (request.method === 'OPTIONS') {`,
      `      return new Response(null, { status: 204, headers: cors.headers });`,
      `    }`,
      `    if (url.pathname === '/.well-known/oauth-protected-resource') {`,
      `      return Response.json(PRM, { headers: cors.headers });`,
      `    }`,
      `    if (url.pathname === ${canonicalSlashPathJson}) {`,
      `      return new Response(null, { status: 308, headers: { ...cors.headers, Location: ${canonicalPathJson} + url.search } });`,
      `    }`,
      `    if (url.pathname === ${canonicalPathJson} && request.method === 'POST') {`,
      `      const auth = request.headers.get('Authorization') || '';`,
      `      if (!auth.startsWith('Bearer ')) {`,
      `        return new Response(JSON.stringify({ error: 'unauthorized' }), {`,
      `          status: 401,`,
      `          headers: { ...cors.headers, 'Content-Type': 'application/json', 'WWW-Authenticate': ${JSON.stringify(wwwAuthHeader)} }`,
      `        });`,
      `      }`,
      `      // Verify JWT signature (JWKS), iss === ${JSON.stringify(issuerUrl)}, aud === RESOURCE (RFC 8707), exp, and scope`,
      `      return Response.json({ ok: true }, { headers: cors.headers });`,
      `    }`,
      `    return new Response('Not Found', { status: 404, headers: cors.headers });`,
      `  }`,
      `};`
    ].join('\n');
  } else {
    const envLines = envKeyList.length
      ? envKeyList.map((k) => `${k} = os.environ["${k}"]  # server-side secret only`).join('\n')
      : '# Load upstream secrets from os.environ[...] only';
    server_snippet = [
      `# FastAPI / Pure ASGI (Python) Streamable HTTP MCP + RFC 9728 (${resolvedPreset})`,
      `import os`,
      `from fastapi import FastAPI, Request`,
      `from fastapi.responses import JSONResponse`,
      '',
      `app = FastAPI(redirect_slashes=False)  # Avoids 307 redirect trap on POST /mcp/`,
      `RESOURCE = ${JSON.stringify(canonical_url)}`,
      `PRM = ${JSON.stringify(prmObj, null, 2)}`,
      `ALLOWED_ORIGINS = [s.strip().rstrip("/") for s in os.environ.get("ALLOWED_ORIGINS", "").split(",") if s.strip()]`,
      `BASE_CORS_HEADERS = [`,
      `    (b"access-control-allow-methods", b"GET, POST, DELETE, OPTIONS"),`,
      `    (b"access-control-allow-headers", b"Authorization, Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id, Last-Event-ID"),`,
      `    (b"access-control-expose-headers", b"Mcp-Session-Id, WWW-Authenticate"),`,
      `]`,
      envLines,
      '',
      `def resolve_cors(req_origin: str):`,
      `    headers = list(BASE_CORS_HEADERS)`,
      `    if not ALLOWED_ORIGINS or "*" in ALLOWED_ORIGINS:`,
      `        headers.append((b"access-control-allow-origin", b"*"))`,
      `        return True, headers`,
      `    headers.append((b"vary", b"Origin"))`,
      `    if not req_origin:`,
      `        return True, headers  # Allow non-browser CLI requests without Origin`,
      `    normalized = req_origin.rstrip("/").lower()`,
      `    if any(o.lower() == normalized for o in ALLOWED_ORIGINS):`,
      `        headers.append((b"access-control-allow-origin", req_origin.encode("latin-1")))`,
      `        return True, headers`,
      `    return False, headers`,
      '',
      `class McpTransportMiddleware:`,
      `    def __init__(self, asgi_app):`,
      `        self.asgi_app = asgi_app`,
      '',
      `    async def __call__(self, scope, receive, send):`,
      `        if scope["type"] != "http":`,
      `            await self.asgi_app(scope, receive, send)`,
      `            return`,
      `        req_headers = dict(scope.get("headers", []))`,
      `        origin = req_headers.get(b"origin", b"").decode("latin-1")`,
      `        allowed, cors_headers = resolve_cors(origin)`,
      `        if not allowed:`,
      `            body = b'{"error":"origin_not_allowed"}'`,
      `            headers = cors_headers + [(b"content-type", b"application/json")]`,
      `            await send({"type": "http.response.start", "status": 403, "headers": headers})`,
      `            await send({"type": "http.response.body", "body": body})`,
      `            return`,
      `        method = scope.get("method", "")`,
      `        path = scope.get("path", "")`,
      `        if method == "OPTIONS":`,
      `            await send({"type": "http.response.start", "status": 204, "headers": cors_headers})`,
      `            await send({"type": "http.response.body", "body": b""})`,
      `            return`,
      `        if path == ${canonicalSlashPathJson}:`,
      `            qs = scope.get("query_string", b"")`,
      `            loc = ${canonicalPathJson}.encode("latin-1") + (b"?" + qs if qs else b"")`,
      `            headers = cors_headers + [(b"location", loc)]`,
      `            await send({"type": "http.response.start", "status": 308, "headers": headers})`,
      `            await send({"type": "http.response.body", "body": b""})`,
      `            return`,
      `        async def send_with_cors(message):`,
      `            if message["type"] == "http.response.start":`,
      `                message["headers"] = list(message.get("headers", [])) + cors_headers`,
      `            await send(message)`,
      `        await self.asgi_app(scope, receive, send_with_cors)`,
      '',
      `app.add_middleware(McpTransportMiddleware)`,
      '',
      `@app.get("/.well-known/oauth-protected-resource")`,
      `def prm():`,
      `    return JSONResponse(PRM, headers={"Access-Control-Expose-Headers": "Mcp-Session-Id, WWW-Authenticate"})`,
      '',
      `@app.post(${canonicalPathJson})`,
      `async def mcp_endpoint(request: Request):`,
      `    auth = request.headers.get("authorization", "")`,
      `    if not auth.startswith("Bearer "):`,
      `        return JSONResponse({"error": "unauthorized"}, status_code=401, headers={"WWW-Authenticate": ${JSON.stringify(wwwAuthHeader)}, "Access-Control-Expose-Headers": "Mcp-Session-Id, WWW-Authenticate"})`,
      `    # Verify JWT signature (JWKS), iss == ${JSON.stringify(issuerUrl)}, aud == RESOURCE (RFC 8707), exp, and scope`,
      `    return JSONResponse({"ok": True}, headers={"Access-Control-Expose-Headers": "Mcp-Session-Id, WWW-Authenticate"})`
    ].join('\n');
  }

  // Score (6 deterministic readiness checks)
  const checks = [
    {
      id: 'valid_mcp_servers',
      passed: true,
      label: `Parsed ${serverEntries.length} MCP server(s) from mcpServers`
    },
    {
      id: 'no_static_env_secrets',
      passed: flagged_secrets.length === 0,
      label: flagged_secrets.length === 0
        ? 'No static secret env keys found in client config'
        : `${flagged_secrets.length} static secret env key(s) detected`
    },
    {
      id: 'no_inline_cli_credentials',
      passed: inline_arg_risks.length === 0,
      label: inline_arg_risks.length === 0
        ? 'No inline CLI credential flags detected in args'
        : `${inline_arg_risks.length} inline CLI credential risk(s) detected`
    },
    {
      id: 'target_url_https',
      passed: isHttps,
      label: isHttps ? 'Target URL enforces HTTPS' : 'Target URL uses insecure http://'
    },
    {
      id: 'target_url_no_trailing_slash',
      passed: !hadTrailingSlash && !isRootSlash,
      label: (!hadTrailingSlash && !isRootSlash)
        ? 'Canonical URL omits trailing slash'
        : 'Target URL includes trailing slash "/"'
    },
    {
      id: 'target_url_clean_resource',
      passed: !parsedUrl.search && !parsedUrl.hash,
      label: (!parsedUrl.search && !parsedUrl.hash)
        ? 'Canonical URL has no query string or fragment'
        : 'Target URL contains query string or fragment'
    }
  ];
  const score = checks.filter((c) => c.passed).length;
  const total = checks.length;
  const hasCriticalRisk = flagged_secrets.some((s) => !s.is_placeholder)
    || inline_arg_risks.length > 0
    || (isHttp && !isLocalhost);
  const verdict = score === total ? 'PASS' : (hasCriticalRisk || score < 4 ? 'FAIL' : 'WARN');

  // Ordered migration checklist
  const migration_checklist = [];
  if (flagged_secrets.length > 0) {
    migration_checklist.push(
      `Remove ${flagged_secrets.length} static secret env key(s) (${envKeyList.join(', ')}) from client stdio JSON and bind them strictly as server-side secrets.`
    );
  }
  if (inline_arg_risks.length > 0) {
    migration_checklist.push(
      `Remove ${inline_arg_risks.length} inline CLI credential flag(s)/literal(s) from args and read upstream tokens from server runtime secrets.`
    );
  }
  if (url_warnings.length > 0) {
    migration_checklist.push(
      `Canonicalize target URL to ${canonical_url} (HTTPS, no trailing slash, no query/fragment) and configure HTTP 308 redirect for trailing-slash requests.`
    );
  }
  migration_checklist.push(
    `Deploy ${resolvedStack} Streamable HTTP endpoint at ${canonical_url} with GET /.well-known/oauth-protected-resource (RFC 9728) referencing ${issuerUrl}.`,
    'Return HTTP 401 with WWW-Authenticate: Bearer resource_metadata=... on unauthenticated POST requests and expose Mcp-Session-Id & WWW-Authenticate via CORS.',
    `Enforce OAuth 2.1 + PKCE S256 and exact RFC 8707 JWT aud === "${canonical_url}" validation on the server.`,
    'Replace local stdio entries in Claude Code, Cursor, Claude Desktop (mcp-remote), and VS Code Copilot with the generated client_configs.'
  );

  // Additive non-scoring advisory checks (never alter core score, total, verdict, checks, or url_warnings)
  const ssrfIssuerCandidates = [];
  if (typeof issuer_url === 'string' && issuer_url.trim()) {
    ssrfIssuerCandidates.push(issuer_url.trim());
  } else if (issuerUrl) {
    ssrfIssuerCandidates.push(issuerUrl);
  }
  const ssrfMetadataCheck = evaluateSsrfMetadataTargetAdvisory({
    targetUrl: rawUrlInput,
    prmResource: canonical_url,
    prmAuthorizationServers: ssrfIssuerCandidates
  });
  const advisoryChecks = [ssrfMetadataCheck];
  const advisoryWarnings = advisoryChecks.filter((c) => c.status === 'FAIL');

  return {
    score,
    total,
    verdict,
    server_count: serverEntries.length,
    canonical_url,
    url_warnings,
    flagged_secrets,
    inline_arg_risks,
    client_configs,
    server_snippet,
    migration_checklist,
    advisoryChecks,
    advisoryWarnings,
    summary: {
      message: `${score}/${total} migration readiness checks passed (${verdict}): ${serverEntries.length} server(s), ${flagged_secrets.length} secret env key(s), ${inline_arg_risks.length} inline arg risk(s), ${url_warnings.length} URL warning(s).`,
      idp_preset: resolvedPreset,
      server_stack: resolvedStack,
      issuer_url: issuerUrl,
      secret_count: flagged_secrets.length,
      inline_arg_risk_count: inline_arg_risks.length,
      url_warning_count: url_warnings.length
    }
  };
}

function simulateMcpTransportError({
  scenario,
  http_status,
  headers,
  body,
  stack,
  targetUrl,
  target_url,
  origin,
  originStatus,
  origin_status,
  noOriginStatus,
  no_origin_status
}) {
  const ALLOWED_SCENARIOS = [
    'redirect_307_downgrade',
    'missing_expose_session',
    'options_blocked',
    'www_auth_comma_bug',
    'jsonrpc_error_triage',
    'sse_proxy_buffering',
    'ssrf_metadata_target',
    'custom'
  ];
  const ALLOWED_STACKS = ['express', 'cloudflare', 'fastapi', 'nginx'];

  const hasScenario = scenario !== undefined && scenario !== null && String(scenario).trim() !== '';
  const hasStatus = http_status !== undefined && http_status !== null && http_status !== '';
  const hasHeaders = headers !== undefined && headers !== null && (
    (typeof headers === 'string' && headers.trim() !== '')
    || (typeof headers === 'object' && !Array.isArray(headers) && Object.keys(headers).length > 0)
  );
  const hasBody = body !== undefined && body !== null && (
    (typeof body === 'string' && body.trim() !== '')
    || (typeof body === 'object')
  );

  if (headers !== undefined && headers !== null && (typeof headers !== 'string' && (typeof headers !== 'object' || Array.isArray(headers)))) {
    throw new Error('headers must be a plain object or raw HTTP header string.');
  }
  if (typeof headers === 'string' && headers.length > 20000) {
    throw new Error('headers exceeds maximum length of 20000 characters.');
  }

  let bodyStr = '';
  if (body !== undefined && body !== null) {
    bodyStr = typeof body === 'string' ? body : JSON.stringify(body);
    if (bodyStr.length > 40000) {
      throw new Error('body exceeds maximum length of 40000 characters.');
    }
  }

  if (!hasScenario && !hasStatus && !hasHeaders && !hasBody) {
    throw new Error('Provide scenario, or at least one of http_status, headers, or body.');
  }

  const resolvedScenario = hasScenario ? String(scenario).trim().toLowerCase() : 'custom';
  if (!ALLOWED_SCENARIOS.includes(resolvedScenario)) {
    throw new Error(`Invalid scenario "${scenario}". Allowed values: ${ALLOWED_SCENARIOS.join(', ')}.`);
  }

  const resolvedStack = (stack !== undefined && stack !== null && String(stack).trim() !== '')
    ? String(stack).trim().toLowerCase()
    : 'express';
  if (!ALLOWED_STACKS.includes(resolvedStack)) {
    throw new Error(`Invalid stack "${stack}". Allowed values: ${ALLOWED_STACKS.join(', ')}.`);
  }

  let parsedStatus = null;
  if (hasStatus) {
    const num = Number(http_status);
    if (!Number.isInteger(num) || num < 100 || num > 599) {
      throw new Error(`Invalid http_status "${http_status}". Must be an integer between 100 and 599.`);
    }
    parsedStatus = num;
  }

  if (resolvedScenario === 'custom' && parsedStatus === null && !hasHeaders && !hasBody) {
    throw new Error('Scenario "custom" requires at least one of http_status, headers, or body.');
  }

  // Normalize headers map (lowercase keys; preserve comma-joined duplicate headers)
  const normHeaders = {};
  let statusFromRawHeaders = null;
  const appendHeader = (k, v) => {
    const key = String(k || '').trim().toLowerCase();
    const val = String(v ?? '').trim();
    if (!key) return;
    if (Object.prototype.hasOwnProperty.call(normHeaders, key)) {
      normHeaders[key] = `${normHeaders[key]}, ${val}`;
    } else {
      normHeaders[key] = val;
    }
  };

  if (typeof headers === 'string' && headers.trim()) {
    const lines = headers.replace(/\r\n/g, '\n').split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const statusMatch = trimmed.match(/^HTTP\/[0-9.]+\s+(\d{3})\b/i);
      if (statusMatch) {
        statusFromRawHeaders = Number(statusMatch[1]);
        continue;
      }
      const colonIdx = trimmed.indexOf(':');
      if (colonIdx > 0) {
        appendHeader(trimmed.slice(0, colonIdx), trimmed.slice(colonIdx + 1));
      }
    }
  } else if (headers && typeof headers === 'object' && !Array.isArray(headers)) {
    const rawJson = JSON.stringify(headers);
    if (rawJson.length > 20000) {
      throw new Error('headers exceeds maximum serialized length of 20000 characters.');
    }
    for (const [k, v] of Object.entries(headers)) {
      if (Array.isArray(v)) {
        for (const item of v) appendHeader(k, item);
      } else {
        appendHeader(k, v);
      }
    }
  }

  // Scenario defaults (applied when caller leaves fields unspecified)
  const PRESETS = {
    redirect_307_downgrade: {
      http_status: 307,
      headers: {
        location: 'http://mcp.example.com/mcp',
        'content-type': 'application/json'
      },
      body: JSON.stringify({ error: 'Temporary Redirect from /mcp/ to http://mcp.example.com/mcp' })
    },
    missing_expose_session: {
      http_status: 200,
      headers: {
        'content-type': 'application/json',
        'access-control-allow-origin': 'https://claude.ai',
        'access-control-expose-headers': 'Content-Type',
        'mcp-session-id': 'sess_example_019a2b'
      },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, result: { protocolVersion: '2025-06-18' } })
    },
    options_blocked: {
      http_status: 403,
      headers: {
        'content-type': 'application/json',
        allow: 'POST'
      },
      body: JSON.stringify({ error: 'Forbidden: OPTIONS preflight rejected' })
    },
    www_auth_comma_bug: {
      http_status: 401,
      headers: {
        'content-type': 'application/json',
        'www-authenticate': 'Bearer realm="mcp", resource_metadata="https://mcp.example.com/.well-known/oauth-protected-resource", Bearer error="invalid_token"'
      },
      body: JSON.stringify({ error: 'unauthorized', error_description: 'Missing or invalid Bearer token' })
    },
    jsonrpc_error_triage: {
      http_status: 400,
      headers: {
        'content-type': 'application/json'
      },
      body: JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid Request' } })
    },
    sse_proxy_buffering: {
      http_status: 200,
      headers: {
        'content-type': 'text/event-stream; charset=utf-8',
        'x-accel-buffering': 'yes',
        'cache-control': 'public, max-age=60'
      },
      body: 'event: message\ndata: {"jsonrpc":"2.0","id":1,"result":{"ok":true}}\n\n'
    },
    ssrf_metadata_target: {
      http_status: 401,
      headers: {
        'content-type': 'application/json',
        'www-authenticate': 'Bearer resource_metadata="http://169.254.169.254/latest/meta-data/"'
      },
      body: JSON.stringify({ error: 'unauthorized', error_description: 'Missing or invalid Bearer token' })
    }
  };

  const preset = PRESETS[resolvedScenario] || null;
  const effectiveStatus = parsedStatus !== null
    ? parsedStatus
    : (statusFromRawHeaders !== null ? statusFromRawHeaders : (preset ? preset.http_status : 200));

  const effectiveHeaders = preset ? { ...preset.headers, ...normHeaders } : { ...normHeaders };
  const effectiveBody = hasBody ? bodyStr : (preset ? preset.body : '');

  // Extract JSON-RPC payload if present
  let parsedBody = null;
  if (effectiveBody.trim().startsWith('{')) {
    try {
      parsedBody = JSON.parse(effectiveBody);
    } catch {
      parsedBody = null;
    }
  }

  const locationVal = String(effectiveHeaders.location || '').trim();
  const acaoVal = String(effectiveHeaders['access-control-allow-origin'] || '').trim();
  const acamVal = String(effectiveHeaders['access-control-allow-methods'] || '').trim().toUpperCase();
  const acehVal = String(effectiveHeaders['access-control-expose-headers'] || '').trim().toLowerCase();
  const wwwAuthVal = String(effectiveHeaders['www-authenticate'] || '').trim();
  const contentTypeVal = String(effectiveHeaders['content-type'] || '').trim().toLowerCase();
  const xAccelVal = String(effectiveHeaders['x-accel-buffering'] || '').trim().toLowerCase();
  const cacheControlVal = String(effectiveHeaders['cache-control'] || '').trim().toLowerCase();

  // Check 1: Redirect safety (301/302/303/307 break POST /mcp clients; only canonical 200/401 or 308 is safe)
  const isUnsafeRedirect = [301, 302, 303, 307].includes(effectiveStatus);
  const redirectSafe = !isUnsafeRedirect;

  // Check 2: HTTPS no-downgrade on Location
  const hasHttpDowngrade = /^http:\/\//i.test(locationVal) && !/^http:\/\/(localhost|127\.0\.0\.1|\[\:\:1\])(:|\/|$)/i.test(locationVal);
  const httpsNoDowngrade = !hasHttpDowngrade;

  // Check 3: CORS preflight safety
  const isOptionsBlocked = resolvedScenario === 'options_blocked'
    ? (effectiveStatus === 403 || effectiveStatus === 405 || effectiveStatus === 404 || !acaoVal)
    : (
      ((effectiveStatus === 403 || effectiveStatus === 405) && !acaoVal)
      || (effectiveStatus === 204 && !acaoVal && Object.keys(effectiveHeaders).length > 0 && !wwwAuthVal)
      || (acamVal.length > 0 && !acamVal.includes('OPTIONS') && !acamVal.includes('*'))
    );
  const corsPreflightOk = !isOptionsBlocked;

  // Check 4: Access-Control-Expose-Headers includes Mcp-Session-Id
  const corsContextPresent = Boolean(acaoVal) || Boolean(acehVal) || Boolean(effectiveHeaders['mcp-session-id']) || resolvedScenario === 'missing_expose_session';
  const exposesSessionId = acehVal.split(',').map((s) => s.trim()).includes('mcp-session-id') || acehVal === '*';
  const exposeSessionOk = corsContextPresent ? exposesSessionId : true;

  // Check 5: RFC 9728 WWW-Authenticate validity & comma-bug check
  const rmMatches = wwwAuthVal.match(/resource_metadata\s*=/gi) || [];
  const hasCommaJoinedChallenge = /,\s*(?:Bearer|Basic|Digest|DPoP)\b/i.test(wwwAuthVal) || rmMatches.length > 1;
  const rmValueMatch = wwwAuthVal.match(/resource_metadata\s*=\s*(?:"([^"]*)"|([^\s,]+))/i);
  const rmValue = rmValueMatch ? (rmValueMatch[1] ?? rmValueMatch[2] ?? '') : '';
  const rmQuoted = rmValueMatch ? wwwAuthVal.slice(rmValueMatch.index).includes(`"${rmValue}"`) : false;
  const rmInsecure = /^http:\/\//i.test(rmValue) && !/^http:\/\/(localhost|127\.0\.0\.1|\[\:\:1\])(:|\/|$)/i.test(rmValue);
  let wwwAuthFailDetail = '';
  if (effectiveStatus === 401 && !wwwAuthVal) {
    wwwAuthFailDetail = 'HTTP 401 response omits WWW-Authenticate header (RFC 9728 §5.1).';
  } else if (wwwAuthVal) {
    if (hasCommaJoinedChallenge) {
      wwwAuthFailDetail = 'Comma-joined multiple WWW-Authenticate challenges or duplicate resource_metadata= detected (breaks single-scheme Bearer parsers).';
    } else if (!rmValueMatch) {
      wwwAuthFailDetail = 'WWW-Authenticate header is missing resource_metadata="<origin>/.well-known/oauth-protected-resource".';
    } else if (!rmQuoted) {
      wwwAuthFailDetail = 'resource_metadata parameter value must be double-quoted per RFC 9728 / RFC 9110.';
    } else if (rmInsecure) {
      wwwAuthFailDetail = `resource_metadata URL uses insecure http:// (${rmValue}).`;
    }
  }
  const wwwAuthValid = !wwwAuthFailDetail;

  // Check 6: JSON-RPC 2.0 envelope & HTTP protocol error triage
  const JSONRPC_CATALOG = {
    [-32700]: {
      name: 'Parse error',
      cause: 'Malformed JSON request body (truncated payload, invalid UTF-8, stray trailing comma, or wrong Content-Encoding).',
      fix: 'Validate raw request body as UTF-8 JSON and confirm clients send Content-Type: application/json.'
    },
    [-32600]: {
      name: 'Invalid Request',
      cause: 'Payload is valid JSON but violates JSON-RPC 2.0 envelope rules (missing "jsonrpc":"2.0", invalid method type, or empty batch).',
      fix: 'Ensure every request includes { "jsonrpc": "2.0", "id": ..., "method": "..." } and return HTTP 400 on envelope errors.'
    },
    [-32601]: {
      name: 'Method not found',
      cause: 'Client invoked a method or tool route not registered on this MCP server (or hit a legacy SSE /messages path).',
      fix: 'Implement initialize, notifications/initialized, ping, tools/list, and tools/call on canonical POST /mcp.'
    },
    [-32602]: {
      name: 'Invalid params',
      cause: 'Tool or method arguments failed inputSchema validation (missing required field, wrong enum, or extra property).',
      fix: 'Verify client arguments against tools/list inputSchema and return clear field-level validation details.'
    },
    [-32603]: {
      name: 'Internal error',
      cause: 'Unhandled server exception inside JSON-RPC dispatch or upstream API call.',
      fix: 'Wrap tool handlers in try/catch, return structured isError: true for tool-level failures, and log correlated request IDs server-side.'
    },
    [-32001]: {
      name: 'Server / Auth Error',
      cause: 'Server-defined authentication, session, or policy rejection returned inside JSON-RPC body.',
      fix: 'Reject unauthenticated requests with HTTP 401 + RFC 9728 WWW-Authenticate header instead of HTTP 200 with -32001.'
    }
  };

  let jsonrpcError = null;
  if (parsedBody && parsedBody.error && typeof parsedBody.error === 'object' && Number.isInteger(Number(parsedBody.error.code))) {
    const code = Number(parsedBody.error.code);
    const entry = JSONRPC_CATALOG[code] || {
      name: 'Application / Server error',
      cause: String(parsedBody.error.message || 'Unspecified JSON-RPC error.'),
      fix: 'Inspect server logs and align error codes with JSON-RPC 2.0 (-32700..-32603) or HTTP 401/403/400 status semantics.'
    };
    jsonrpcError = {
      code,
      name: entry.name,
      message: String(parsedBody.error.message || entry.name),
      cause: entry.cause,
      fix: entry.fix
    };
  }

  let jsonrpcEnvelopeOk = true;
  let jsonrpcFailDetail = '';
  if (jsonrpcError) {
    jsonrpcEnvelopeOk = false;
    jsonrpcFailDetail = `JSON-RPC ${jsonrpcError.code} (${jsonrpcError.name}): ${jsonrpcError.cause}`;
  } else if (effectiveStatus === 406) {
    jsonrpcEnvelopeOk = false;
    jsonrpcFailDetail = 'HTTP 406 Not Acceptable: server rejected client Accept header (Streamable HTTP expects application/json, text/event-stream).';
  } else if (effectiveStatus === 415) {
    jsonrpcEnvelopeOk = false;
    jsonrpcFailDetail = 'HTTP 415 Unsupported Media Type: missing or invalid Content-Type: application/json.';
  } else if (effectiveStatus === 400 || effectiveStatus === 404 || effectiveStatus >= 500) {
    jsonrpcEnvelopeOk = false;
    jsonrpcFailDetail = `HTTP ${effectiveStatus} transport/endpoint error on MCP request.`;
  } else if (resolvedScenario === 'jsonrpc_error_triage' && !jsonrpcError) {
    jsonrpcEnvelopeOk = false;
    jsonrpcFailDetail = `HTTP ${effectiveStatus} JSON-RPC / transport error triage triggered.`;
  }

  // Check 7: SSE proxy buffering disabled
  const isSseContext = contentTypeVal.includes('text/event-stream')
    || resolvedScenario === 'sse_proxy_buffering'
    || ['yes', 'on', '1', 'true'].includes(xAccelVal);
  const bufferingExplicitlyOn = ['yes', 'on', '1', 'true'].includes(xAccelVal);
  const bufferingExplicitlyOff = xAccelVal === 'no' || xAccelVal === '0' || xAccelVal === 'off';
  const cacheBlocksStream = /public|max-age=(?:[1-9]\d*)/i.test(cacheControlVal) && !cacheControlVal.includes('no-cache') && !cacheControlVal.includes('no-store');
  const sseBufferingOk = !isSseContext || (!bufferingExplicitlyOn && bufferingExplicitlyOff && !cacheBlocksStream);

  // Build checks array with exact penalties
  const checks = [
    {
      id: 'redirect_safe',
      passed: redirectSafe,
      severity: redirectSafe ? 'PASS' : (effectiveStatus === 307 && !hasHttpDowngrade ? 'HIGH' : 'CRITICAL'),
      penalty: redirectSafe ? 0 : (effectiveStatus === 307 && !hasHttpDowngrade ? 35 : 45),
      label: redirectSafe ? 'No unsafe 301/302/307 redirect on /mcp' : `Unsafe HTTP ${effectiveStatus} redirect on MCP endpoint`,
      detail: redirectSafe
        ? `HTTP ${effectiveStatus} avoids POST-dropping or temporary 307 redirects.`
        : `HTTP ${effectiveStatus}${locationVal ? ` -> ${locationVal}` : ''} breaks Streamable HTTP POST clients; canonicalize /mcp or return HTTP 308 permanent redirect for /mcp/.`
    },
    {
      id: 'https_no_downgrade',
      passed: httpsNoDowngrade,
      severity: httpsNoDowngrade ? 'PASS' : 'CRITICAL',
      penalty: httpsNoDowngrade ? 0 : 25,
      label: httpsNoDowngrade ? 'No HTTPS->HTTP redirect downgrade' : 'Location header downgrades HTTPS to insecure HTTP',
      detail: httpsNoDowngrade
        ? (locationVal ? `Location target stays safe (${locationVal}).` : 'No insecure http:// Location redirect header observed.')
        : `Redirect Location "${locationVal}" downgrades TLS to http://, causing SDKs to abort or strip Authorization headers.`
    },
    {
      id: 'cors_preflight_ok',
      passed: corsPreflightOk,
      severity: corsPreflightOk ? 'PASS' : 'HIGH',
      penalty: corsPreflightOk ? 0 : 35,
      label: corsPreflightOk ? 'CORS OPTIONS preflight allowed' : `CORS OPTIONS preflight blocked (HTTP ${effectiveStatus})`,
      detail: corsPreflightOk
        ? 'No blocked CORS preflight detected.'
        : 'Browser MCP clients require HTTP 204/200 on OPTIONS with Access-Control-Allow-Origin and Access-Control-Allow-Methods including OPTIONS.'
    },
    {
      id: 'expose_session_id',
      passed: exposeSessionOk,
      severity: exposeSessionOk ? 'PASS' : 'WARN',
      penalty: exposeSessionOk ? 0 : 15,
      label: exposeSessionOk ? 'Mcp-Session-Id exposed to browser clients' : 'Access-Control-Expose-Headers omits Mcp-Session-Id',
      detail: exposeSessionOk
        ? (corsContextPresent ? 'Mcp-Session-Id is exposed via Access-Control-Expose-Headers.' : 'No cross-origin CORS exposure violation observed.')
        : `Browser clients cannot read Mcp-Session-Id (saw "${acehVal || '(missing)'}"). Add Mcp-Session-Id to Access-Control-Expose-Headers.`
    },
    {
      id: 'www_auth_valid',
      passed: wwwAuthValid,
      severity: wwwAuthValid ? 'PASS' : 'HIGH',
      penalty: wwwAuthValid ? 0 : 35,
      label: wwwAuthValid ? 'RFC 9728 WWW-Authenticate header clean' : 'Invalid or comma-joined WWW-Authenticate header',
      detail: wwwAuthValid
        ? (wwwAuthVal ? 'Single clean Bearer challenge with quoted resource_metadata.' : 'No WWW-Authenticate violation observed.')
        : wwwAuthFailDetail
    },
    {
      id: 'jsonrpc_envelope_ok',
      passed: jsonrpcEnvelopeOk,
      severity: jsonrpcEnvelopeOk ? 'PASS' : 'HIGH',
      penalty: jsonrpcEnvelopeOk ? 0 : 30,
      label: jsonrpcEnvelopeOk ? 'JSON-RPC 2.0 / HTTP framing healthy' : (jsonrpcError ? `JSON-RPC ${jsonrpcError.code} (${jsonrpcError.name})` : `HTTP ${effectiveStatus} protocol error`),
      detail: jsonrpcEnvelopeOk
        ? 'No JSON-RPC 2.0 error object or 400/404/406/415/5xx failure detected.'
        : jsonrpcFailDetail
    },
    {
      id: 'sse_buffering_disabled',
      passed: sseBufferingOk,
      severity: sseBufferingOk ? 'PASS' : 'WARN',
      penalty: sseBufferingOk ? 0 : 20,
      label: sseBufferingOk ? 'SSE streaming flush safe' : 'SSE proxy buffering enabled or missing X-Accel-Buffering: no',
      detail: sseBufferingOk
        ? 'No SSE proxy buffering misconfiguration detected.'
        : 'text/event-stream responses require X-Accel-Buffering: no and Cache-Control: no-cache, no-transform to avoid stalled/timed-out streams.'
    }
  ];

  const totalPenalty = checks.reduce((sum, c) => sum + (c.passed ? 0 : c.penalty), 0);
  const score = Math.max(0, Math.min(100, 100 - totalPenalty));
  const failedChecks = checks.filter((c) => !c.passed);

  let severity = 'PASS';
  if (failedChecks.some((c) => c.severity === 'CRITICAL') || score <= 40) {
    severity = 'CRITICAL';
  } else if (failedChecks.some((c) => c.severity === 'HIGH') || score <= 74) {
    severity = 'HIGH';
  } else if (failedChecks.length > 0 || score < 100) {
    severity = 'WARN';
  }

  // Affected clients & spec violations
  const clientSet = new Set();
  const violationSet = new Set();
  if (!redirectSafe || !httpsNoDowngrade) {
    for (const cl of ['Claude Code', 'Claude Desktop (mcp-remote)', 'Cursor', 'ChatGPT Connectors', 'VS Code Copilot']) clientSet.add(cl);
    if (!redirectSafe) violationSet.add(`RFC 9110 §15.4 (HTTP ${effectiveStatus} redirect breaks POST /mcp; use canonical /mcp or HTTP 308 permanent redirect for /mcp/)`);
    if (!httpsNoDowngrade) violationSet.add('RFC 9728 §3.1 / TLS Transport (Location header downgrades HTTPS to http://, causing Authorization stripping)');
  }
  if (!corsPreflightOk) {
    for (const cl of ['claude.ai Web Connector', 'ChatGPT Web Connectors', 'Browser MCP Inspectors', 'ActionBridge /playground']) clientSet.add(cl);
    violationSet.add('Fetch CORS Preflight Spec (OPTIONS must return 204/200 with Allow-Origin, Allow-Methods, and Allow-Headers)');
  }
  if (!exposeSessionOk) {
    for (const cl of ['claude.ai Web Connector', 'Browser MCP Inspectors', 'Web-based MCP Clients']) clientSet.add(cl);
    violationSet.add('Fetch CORS Exposure Spec (Access-Control-Expose-Headers must list Mcp-Session-Id for browser session continuity)');
  }
  if (!wwwAuthValid) {
    for (const cl of ['Claude Code', 'Claude Desktop / claude.ai', 'Cursor', 'ChatGPT Connectors']) clientSet.add(cl);
    if (hasCommaJoinedChallenge) {
      violationSet.add('RFC 9110 §11.6.1 (comma-joined WWW-Authenticate challenges break single-scheme Bearer OAuth discovery parsers)');
    }
    violationSet.add('RFC 9728 §5.1 (401 must return single clean Bearer resource_metadata="<origin>/.well-known/oauth-protected-resource")');
  }
  if (!jsonrpcEnvelopeOk) {
    for (const cl of ['Claude Code', 'Cursor', 'VS Code Copilot', 'ChatGPT Connectors']) clientSet.add(cl);
    if (jsonrpcError) {
      violationSet.add(`JSON-RPC 2.0 Error ${jsonrpcError.code} (${jsonrpcError.name}): ${jsonrpcError.fix}`);
    } else {
      violationSet.add(`MCP Streamable HTTP Framing (HTTP ${effectiveStatus} rejected valid client request envelope or Accept/Content-Type headers)`);
    }
  }
  if (!sseBufferingOk) {
    for (const cl of ['Claude Code', 'Cursor', 'VS Code Copilot', 'Long-lived Streaming MCP Clients']) clientSet.add(cl);
    violationSet.add('MCP Streamable HTTP SSE Framing (proxy buffering stalls event delivery without X-Accel-Buffering: no)');
  }

  const affected_clients = [...clientSet];
  const spec_violations = [...violationSet];

  // Root cause & verdict
  let root_cause = 'Streamable HTTP /mcp transport headers, redirect policy, and JSON-RPC framing passed all 7 checks.';
  let verdict = 'PASS — Streamable HTTP Transport Healthy';
  if (failedChecks.length > 0) {
    const primary = failedChecks.sort((a, b) => b.penalty - a.penalty)[0];
    root_cause = primary.detail;
    if (severity === 'CRITICAL') {
      verdict = `CRITICAL — ${primary.label}`;
    } else if (severity === 'HIGH') {
      verdict = `HIGH — ${primary.label}`;
    } else {
      verdict = `WARN — ${primary.label}`;
    }
  }

  // Copyable production-ready fix snippet for requested stack
  let fix_snippet = '';
  if (resolvedStack === 'express') {
    fix_snippet = [
      '// Express / Node 22 — RFC 9728 + Streamable HTTP /mcp Transport Fix',
      'const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "")',
      '  .split(",")',
      '  .map((s) => s.trim().replace(/\\/+$/, ""))',
      '  .filter(Boolean);',
      '',
      'function resolveCors(req) {',
      '  const headers = {',
      '    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",',
      '    "Access-Control-Allow-Headers": "Content-Type, Accept, Authorization, Mcp-Session-Id, MCP-Protocol-Version, Last-Event-ID",',
      '    "Access-Control-Expose-Headers": "Mcp-Session-Id, WWW-Authenticate"',
      '  };',
      '  if (ALLOWED_ORIGINS.length === 0 || ALLOWED_ORIGINS.includes("*")) {',
      '    headers["Access-Control-Allow-Origin"] = "*";',
      '    return { allowed: true, headers };',
      '  }',
      '  headers["Vary"] = "Origin";',
      '  const origin = req.headers.origin || "";',
      '  if (!origin) return { allowed: true, headers }; // Allow non-browser CLI requests without Origin',
      '  const normalized = origin.replace(/\\/+$/, "").toLowerCase();',
      '  if (!ALLOWED_ORIGINS.some((o) => o.toLowerCase() === normalized)) {',
      '    return { allowed: false, headers };',
      '  }',
      '  headers["Access-Control-Allow-Origin"] = origin;',
      '  return { allowed: true, headers };',
      '}',
      '',
      'app.use((req, res, next) => {',
      '  if (/^\\/mcp\\/+$/i.test(req.path)) {',
      '    const cors = resolveCors(req);',
      '    for (const [k, v] of Object.entries(cors.headers)) res.setHeader(k, v);',
      '    if (!cors.allowed) return res.status(403).json({ error: "origin_not_allowed" });',
      '    const qs = req.originalUrl.includes("?") ? req.originalUrl.slice(req.originalUrl.indexOf("?")) : "";',
      '    res.setHeader("Location", `/mcp${qs}`);',
      '    return res.status(308).end(); // Permanent method-preserving relative redirect',
      '  }',
      '  return next();',
      '});',
      'app.all("/mcp", (req, res) => {',
      '  const cors = resolveCors(req);',
      '  for (const [k, v] of Object.entries(cors.headers)) res.setHeader(k, v);',
      '  if (!cors.allowed) return res.status(403).json({ error: "origin_not_allowed" });',
      '  if (req.method === "OPTIONS") return res.status(204).end();',
      '  if (!req.headers.authorization) {',
      '    // Single clean RFC 9728 Bearer challenge (never comma-join multiple challenges)',
      '    res.setHeader("WWW-Authenticate", \'Bearer resource_metadata="https://mcp.example.com/.well-known/oauth-protected-resource"\');',
      '    return res.status(401).json({ error: "unauthorized" });',
      '  }',
      '  res.setHeader("X-Accel-Buffering", "no");',
      '  res.setHeader("Cache-Control", "no-cache, no-transform");',
      '  return res.status(200).json({ jsonrpc: "2.0", id: req.body?.id ?? null, result: { ok: true } });',
      '});'
    ].join('\n');
  } else if (resolvedStack === 'cloudflare') {
    fix_snippet = [
      '// Cloudflare Worker (TS) — RFC 9728 + Streamable HTTP /mcp Transport Fix',
      'export interface Env {',
      '  ALLOWED_ORIGINS?: string; // Optional comma-separated allowlist (unset = "*")',
      '}',
      'const BASE_CORS_HEADERS: Record<string, string> = {',
      '  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",',
      '  "Access-Control-Allow-Headers": "Content-Type, Accept, Authorization, Mcp-Session-Id, MCP-Protocol-Version, Last-Event-ID",',
      '  "Access-Control-Expose-Headers": "Mcp-Session-Id, WWW-Authenticate"',
      '};',
      'function resolveCors(req: Request, env: Env = {}): { allowed: boolean; headers: Record<string, string> } {',
      '  const allowList = (env.ALLOWED_ORIGINS ?? "").split(",").map((s) => s.trim().replace(/\\/+$/, "")).filter(Boolean);',
      '  const headers: Record<string, string> = { ...BASE_CORS_HEADERS };',
      '  if (allowList.length === 0 || allowList.includes("*")) {',
      '    headers["Access-Control-Allow-Origin"] = "*";',
      '    return { allowed: true, headers };',
      '  }',
      '  headers["Vary"] = "Origin";',
      '  const origin = req.headers.get("Origin") ?? "";',
      '  if (!origin) return { allowed: true, headers }; // Allow non-browser CLI requests without Origin',
      '  const normalized = origin.replace(/\\/+$/, "").toLowerCase();',
      '  if (!allowList.some((o) => o.toLowerCase() === normalized)) {',
      '    return { allowed: false, headers };',
      '  }',
      '  headers["Access-Control-Allow-Origin"] = origin;',
      '  return { allowed: true, headers };',
      '}',
      'export default {',
      '  async fetch(req: Request, env: Env = {}): Promise<Response> {',
      '    const url = new URL(req.url);',
      '    const cors = resolveCors(req, env);',
      '    if (!cors.allowed) {',
      '      return Response.json({ error: "origin_not_allowed" }, { status: 403, headers: cors.headers });',
      '    }',
      '    if (/^\\/mcp\\/+$/i.test(url.pathname)) {',
      '      return new Response(null, { status: 308, headers: { ...cors.headers, Location: "/mcp" + url.search } });',
      '    }',
      '    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors.headers });',
      '    if (!req.headers.get("Authorization")) {',
      '      return new Response(JSON.stringify({ error: "unauthorized" }), {',
      '        status: 401,',
      '        headers: {',
      '          ...cors.headers,',
      '          "Content-Type": "application/json",',
      '          "WWW-Authenticate": \'Bearer resource_metadata="https://mcp.example.com/.well-known/oauth-protected-resource"\'',
      '        }',
      '      });',
      '    }',
      '    return new Response(JSON.stringify({ jsonrpc: "2.0", id: 1, result: { ok: true } }), {',
      '      headers: { ...cors.headers, "Content-Type": "application/json", "Cache-Control": "no-cache, no-transform", "X-Accel-Buffering": "no" }',
      '    });',
      '  }',
      '};'
    ].join('\n');
  } else if (resolvedStack === 'fastapi') {
    fix_snippet = [
      '# FastAPI / Pure ASGI — RFC 9728 + Streamable HTTP /mcp Transport Fix',
      'import os',
      'from fastapi import FastAPI, Request',
      'from fastapi.responses import JSONResponse, Response',
      '',
      'app = FastAPI(redirect_slashes=False)',
      'ALLOWED_ORIGINS = [s.strip().rstrip("/") for s in os.environ.get("ALLOWED_ORIGINS", "").split(",") if s.strip()]',
      'BASE_CORS = {',
      '    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",',
      '    "Access-Control-Allow-Headers": "Content-Type, Accept, Authorization, Mcp-Session-Id, MCP-Protocol-Version, Last-Event-ID",',
      '    "Access-Control-Expose-Headers": "Mcp-Session-Id, WWW-Authenticate",',
      '}',
      '',
      'def resolve_cors(req_origin: str):',
      '    headers = dict(BASE_CORS)',
      '    if not ALLOWED_ORIGINS or "*" in ALLOWED_ORIGINS:',
      '        headers["Access-Control-Allow-Origin"] = "*"',
      '        return True, headers',
      '    headers["Vary"] = "Origin"',
      '    if not req_origin:',
      '        return True, headers  # Allow non-browser CLI requests without Origin',
      '    normalized = req_origin.rstrip("/").lower()',
      '    if any(o.lower() == normalized for o in ALLOWED_ORIGINS):',
      '        headers["Access-Control-Allow-Origin"] = req_origin',
      '        return True, headers',
      '    return False, headers',
      '',
      '@app.api_route("/mcp/", methods=["GET", "POST", "DELETE", "OPTIONS"])',
      'async def redirect_mcp_slash(request: Request):',
      '    allowed, cors = resolve_cors(request.headers.get("origin", ""))',
      '    if not allowed:',
      '        return JSONResponse({"error": "origin_not_allowed"}, status_code=403, headers=cors)',
      '    qs = request.url.query',
      '    target = f"/mcp?{qs}" if qs else "/mcp"',
      '    return Response(status_code=308, headers={**cors, "Location": target})',
      '',
      '@app.api_route("/mcp", methods=["GET", "POST", "DELETE", "OPTIONS"])',
      'async def mcp_endpoint(request: Request):',
      '    allowed, cors = resolve_cors(request.headers.get("origin", ""))',
      '    if not allowed:',
      '        return JSONResponse({"error": "origin_not_allowed"}, status_code=403, headers=cors)',
      '    if request.method == "OPTIONS":',
      '        return Response(status_code=204, headers=cors)',
      '    if not request.headers.get("authorization"):',
      '        return JSONResponse(',
      '            {"error": "unauthorized"},',
      '            status_code=401,',
      '            headers={**cors, "WWW-Authenticate": \'Bearer resource_metadata="https://mcp.example.com/.well-known/oauth-protected-resource"\'},',
      '        )',
      '    return JSONResponse({"jsonrpc": "2.0", "id": 1, "result": {"ok": True}}, headers={**cors, "X-Accel-Buffering": "no", "Cache-Control": "no-cache, no-transform"})'
    ].join('\n');
  } else {
    fix_snippet = [
      '# Nginx Reverse Proxy — RFC 9728 + Streamable HTTP /mcp Transport Fix',
      'location ~ ^/mcp/+$ {',
      '  absolute_redirect off;',
      '  add_header Access-Control-Allow-Origin "*" always;',
      '  add_header Access-Control-Expose-Headers "Mcp-Session-Id, WWW-Authenticate" always;',
      '  add_header Vary "Origin" always;',
      '  return 308 /mcp$is_args$args;',
      '}',
      'location = /mcp {',
      '  if ($request_method = OPTIONS) {',
      '    add_header Access-Control-Allow-Origin "*" always;',
      '    add_header Access-Control-Allow-Methods "GET, POST, DELETE, OPTIONS" always;',
      '    add_header Access-Control-Allow-Headers "Content-Type, Accept, Authorization, Mcp-Session-Id, MCP-Protocol-Version, Last-Event-ID" always;',
      '    add_header Access-Control-Expose-Headers "Mcp-Session-Id, WWW-Authenticate" always;',
      '    add_header Vary "Origin" always;',
      '    return 204;',
      '  }',
      '  # Prevent upstream/proxy comma-joining duplicate WWW-Authenticate challenges',
      '  proxy_hide_header WWW-Authenticate;',
      '  add_header WWW-Authenticate \'Bearer resource_metadata="https://mcp.example.com/.well-known/oauth-protected-resource"\' always;',
      '  add_header Access-Control-Allow-Origin "*" always;',
      '  add_header Access-Control-Allow-Methods "GET, POST, DELETE, OPTIONS" always;',
      '  add_header Access-Control-Allow-Headers "Content-Type, Accept, Authorization, Mcp-Session-Id, MCP-Protocol-Version, Last-Event-ID" always;',
      '  add_header Access-Control-Expose-Headers "Mcp-Session-Id, WWW-Authenticate" always;',
      '  add_header Vary "Origin" always;',
      '  # Disable SSE proxy buffering for Streamable HTTP event streams',
      '  proxy_buffering off;',
      '  proxy_cache off;',
      '  add_header X-Accel-Buffering "no" always;',
      '  add_header Cache-Control "no-cache, no-transform" always;',
      '  proxy_http_version 1.1;',
      '  proxy_set_header Connection "";',
      '  proxy_pass http://127.0.0.1:8080;',
      '}'
    ].join('\n');
  }

  const cleanChecks = checks.map(({ penalty: _penalty, ...rest }) => rest);
  const checksPassed = cleanChecks.filter((c) => c.passed).length;

  // Additive advisory checks (parity with mcp-rfc9728-probe 57e4675; do not alter core score or 7 checks)
  const rawSimTarget = String(targetUrl ?? target_url ?? '').trim();
  let simTargetProtocol = 'https:';
  let simTrailingUrl = null;
  let simCanonicalUrl = null;
  if (rawSimTarget) {
    try {
      const u = new URL(rawSimTarget);
      simTargetProtocol = u.protocol;
      simTrailingUrl = rawSimTarget;
      simCanonicalUrl = u.origin + u.pathname.replace(/\/+$/, '');
    } catch {
      simTargetProtocol = 'https:';
    }
  }
  const simRawBlocks = typeof headers === 'string' && headers.trim()
    ? parseCurlHeaderBlocksServer(headers)
    : [];
  const simDowngradeBlock = simRawBlocks.find((b) => {
    const loc = String(b.headers.location || '').trim();
    return ADVISORY_REDIRECT_STATUSES.has(b.status)
      && /^http:\/\//i.test(loc)
      && !/^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:|\/|$)/i.test(loc);
  });
  const httpsDowngradeCheck = evaluateHttpsDowngradeRedirectAdvisory({
    targetProtocol: simTargetProtocol,
    status: simDowngradeBlock ? simDowngradeBlock.status : effectiveStatus,
    location: simDowngradeBlock ? (simDowngradeBlock.headers.location || '') : locationVal,
    trailingSlashUrl: simTrailingUrl,
    canonicalUrl: simCanonicalUrl
  });

  const simOriginComp = simRawBlocks.length > 0
    ? extractOriginComparisonFromBlocks(simRawBlocks)
    : { origin: 'https://claude.ai', noOriginStatus: null, originStatus: null };
  const simOrigin = (typeof origin === 'string' && origin.trim()) ? origin.trim() : simOriginComp.origin;
  const simOriginStatus = parseOptionalHttpStatus(originStatus ?? origin_status) ?? simOriginComp.originStatus;
  const simNoOriginStatus = parseOptionalHttpStatus(noOriginStatus ?? no_origin_status) ?? simOriginComp.noOriginStatus;
  const browserOriginCheck = evaluateBrowserOriginBlockedAdvisory({
    origin: simOrigin,
    noOriginStatus: simNoOriginStatus,
    originStatus: simOriginStatus
  });

  const simRmUrls = [];
  const extractSimRmUrls = (rawAuthHeader) => {
    const s = String(rawAuthHeader || '');
    if (!s) return;
    const re = /resource_metadata\s*=\s*(?:"([^"]+)"|([^\s,;]+))/gi;
    let m;
    while ((m = re.exec(s)) !== null) {
      const candidate = String(m[1] ?? m[2] ?? '').trim();
      if (candidate && !simRmUrls.includes(candidate)) simRmUrls.push(candidate);
    }
  };
  for (const b of simRawBlocks) {
    extractSimRmUrls(b.headers['www-authenticate']);
  }
  extractSimRmUrls(effectiveHeaders['www-authenticate']);
  const simRedirectLocations = [];
  for (const b of simRawBlocks) {
    const loc = String(b.headers.location || '').trim();
    if (loc && !simRedirectLocations.includes(loc)) simRedirectLocations.push(loc);
  }
  if (locationVal && !simRedirectLocations.includes(locationVal)) {
    simRedirectLocations.push(locationVal);
  }
  const ssrfMetadataCheck = evaluateSsrfMetadataTargetAdvisory({
    rmUrls: simRmUrls,
    prmResource: (parsedBody && typeof parsedBody.resource === 'string') ? parsedBody.resource : null,
    prmAuthorizationServers: (parsedBody && Array.isArray(parsedBody.authorization_servers)) ? parsedBody.authorization_servers : [],
    redirectLocations: simRedirectLocations,
    targetUrl: rawSimTarget || null,
    baseUrl: simCanonicalUrl || null
  });

  const advisoryChecks = [httpsDowngradeCheck, browserOriginCheck, ssrfMetadataCheck];
  const warnings = advisoryChecks.filter((c) => c.status === 'FAIL');

  return {
    scenario: resolvedScenario,
    stack: resolvedStack,
    http_status: effectiveStatus,
    score,
    severity,
    verdict,
    root_cause,
    affected_clients,
    spec_violations,
    checks: cleanChecks,
    advisoryChecks,
    warnings,
    ...(jsonrpcError ? { jsonrpc_error: jsonrpcError } : {}),
    fix_snippet,
    summary: {
      message: `${severity} (${score}/100) — ${checksPassed}/${cleanChecks.length} transport checks passed for "${resolvedScenario}" (HTTP ${effectiveStatus}, stack: ${resolvedStack}, ${spec_violations.length} violation(s)).`,
      scenario: resolvedScenario,
      stack: resolvedStack,
      score,
      severity,
      http_status: effectiveStatus,
      checks_passed: checksPassed,
      checks_total: cleanChecks.length,
      violation_count: spec_violations.length,
      affected_client_count: affected_clients.length
    }
  };
}

function analyzeMcpSseMigration({
  preset,
  sse_path,
  messages_path,
  has_session_header,
  has_protocol_version,
  has_delete_session,
  has_oauth_prm,
  stack,
  endpoint_url,
  resource_url,
  issuer_url
}) {
  const ALLOWED_PRESETS = [
    'express_sse',
    'python_fastmcp',
    'cf_do_sse',
    'nginx_sse',
    'dual_bridge',
    'custom'
  ];
  const ALLOWED_STACKS = ['typescript', 'fastapi', 'nginx'];

  const hasPreset = preset !== undefined && preset !== null && String(preset).trim() !== '';
  const hasSsePath = sse_path !== undefined && sse_path !== null;
  const hasMessagesPath = messages_path !== undefined && messages_path !== null;
  const hasSessionFlag = has_session_header !== undefined && has_session_header !== null;
  const hasProtocolFlag = has_protocol_version !== undefined && has_protocol_version !== null;
  const hasDeleteFlag = has_delete_session !== undefined && has_delete_session !== null;
  const hasOauthFlag = has_oauth_prm !== undefined && has_oauth_prm !== null;
  const hasAnyCustomField = hasSsePath || hasMessagesPath || hasSessionFlag || hasProtocolFlag || hasDeleteFlag || hasOauthFlag;

  if (!hasPreset && !hasAnyCustomField) {
    throw new Error('Provide preset, or at least one of sse_path, messages_path, has_session_header, has_protocol_version, has_delete_session, or has_oauth_prm.');
  }

  const resolvedPreset = hasPreset ? String(preset).trim().toLowerCase() : 'custom';
  if (!ALLOWED_PRESETS.includes(resolvedPreset)) {
    throw new Error(`Invalid preset "${preset}". Allowed values: ${ALLOWED_PRESETS.join(', ')}.`);
  }

  if (resolvedPreset === 'custom' && !hasAnyCustomField) {
    throw new Error('Preset "custom" requires at least one of sse_path, messages_path, has_session_header, has_protocol_version, has_delete_session, or has_oauth_prm.');
  }

  const validatePath = (value, fieldName) => {
    if (typeof value !== 'string') {
      throw new Error(`${fieldName} must be a string starting with "/".`);
    }
    const trimmed = value.trim();
    if (!trimmed) {
      throw new Error(`${fieldName} cannot be empty.`);
    }
    if (trimmed.length > 240) {
      throw new Error(`${fieldName} exceeds maximum length of 240 characters.`);
    }
    if (!trimmed.startsWith('/')) {
      throw new Error(`Invalid ${fieldName} "${trimmed}". Path must start with "/".`);
    }
    if (/[\s"'`;`<>\\]/.test(trimmed) || trimmed.includes('..') || /[\x00-\x1f\x7f]/.test(trimmed)) {
      throw new Error(`Invalid ${fieldName} "${trimmed}". Path must not contain whitespace, quotes, backticks, angle brackets, backslashes, or traversal segments.`);
    }
    return trimmed;
  };

  const validateBool = (value, fieldName) => {
    if (typeof value !== 'boolean') {
      throw new Error(`${fieldName} must be a boolean.`);
    }
    return value;
  };

  const parsedSsePath = hasSsePath ? validatePath(sse_path, 'sse_path') : null;
  const parsedMessagesPath = hasMessagesPath ? validatePath(messages_path, 'messages_path') : null;
  const parsedSessionFlag = hasSessionFlag ? validateBool(has_session_header, 'has_session_header') : null;
  const parsedProtocolFlag = hasProtocolFlag ? validateBool(has_protocol_version, 'has_protocol_version') : null;
  const parsedDeleteFlag = hasDeleteFlag ? validateBool(has_delete_session, 'has_delete_session') : null;
  const parsedOauthFlag = hasOauthFlag ? validateBool(has_oauth_prm, 'has_oauth_prm') : null;

  const PRESETS = {
    express_sse: {
      label: 'Express SSEServerTransport (Legacy 2024-11-05)',
      sse_path: '/sse',
      messages_path: '/messages',
      has_session_header: false,
      has_protocol_version: false,
      has_delete_session: false,
      has_oauth_prm: false,
      cors_expose_session: false,
      proxy_buffering_off: false,
      default_stack: 'typescript'
    },
    python_fastmcp: {
      label: 'Python FastMCP SSE Server (Legacy)',
      sse_path: '/sse',
      messages_path: '/messages/',
      has_session_header: false,
      has_protocol_version: false,
      has_delete_session: false,
      has_oauth_prm: false,
      cors_expose_session: false,
      proxy_buffering_off: true,
      default_stack: 'fastapi'
    },
    cf_do_sse: {
      label: 'Cloudflare Workers Durable Object SSE',
      sse_path: '/sse',
      messages_path: '/sse/message',
      has_session_header: true,
      has_protocol_version: false,
      has_delete_session: false,
      has_oauth_prm: false,
      cors_expose_session: false,
      proxy_buffering_off: true,
      default_stack: 'typescript'
    },
    nginx_sse: {
      label: 'Nginx Reverse-Proxied SSE Backend',
      sse_path: '/sse',
      messages_path: '/messages',
      has_session_header: true,
      has_protocol_version: false,
      has_delete_session: false,
      has_oauth_prm: false,
      cors_expose_session: false,
      proxy_buffering_off: false,
      default_stack: 'nginx'
    },
    dual_bridge: {
      label: 'Dual-Mode Bridge (Streamable HTTP /mcp + Legacy Fallback)',
      sse_path: '/mcp',
      messages_path: '/mcp',
      has_session_header: true,
      has_protocol_version: true,
      has_delete_session: true,
      has_oauth_prm: true,
      cors_expose_session: true,
      proxy_buffering_off: true,
      default_stack: 'typescript'
    },
    custom: {
      label: 'Custom SSE / Streamable HTTP Configuration',
      sse_path: '/sse',
      messages_path: '/messages',
      has_session_header: false,
      has_protocol_version: false,
      has_delete_session: false,
      has_oauth_prm: false,
      cors_expose_session: false,
      proxy_buffering_off: true,
      default_stack: 'typescript'
    }
  };

  const base = PRESETS[resolvedPreset];

  const hasExplicitStack = stack !== undefined && stack !== null && String(stack).trim() !== '';
  const resolvedStack = hasExplicitStack ? String(stack).trim().toLowerCase() : base.default_stack;
  if (!ALLOWED_STACKS.includes(resolvedStack)) {
    throw new Error(`Invalid stack "${stack}". Allowed values: ${ALLOWED_STACKS.join(', ')}.`);
  }

  const effectiveSsePath = parsedSsePath !== null ? parsedSsePath : base.sse_path;
  const effectiveMessagesPath = parsedMessagesPath !== null ? parsedMessagesPath : base.messages_path;
  const effectiveSessionHeader = parsedSessionFlag !== null ? parsedSessionFlag : base.has_session_header;
  const effectiveProtocolVersion = parsedProtocolFlag !== null ? parsedProtocolFlag : base.has_protocol_version;
  const effectiveDeleteSession = parsedDeleteFlag !== null ? parsedDeleteFlag : base.has_delete_session;
  const effectiveOauthPrm = parsedOauthFlag !== null ? parsedOauthFlag : base.has_oauth_prm;

  const isLegacySseRoute = /(?:^|\/)(?:sse|events|stream)(?:\/|$)/i.test(effectiveSsePath)
    || /messages/i.test(effectiveMessagesPath);
  const stripTrailing = (p) => (p.length > 1 ? p.replace(/\/+$/, '') : p);
  const isUnifiedEndpoint = stripTrailing(effectiveSsePath) === stripTrailing(effectiveMessagesPath) && !/\/messages\/?$/i.test(effectiveMessagesPath);
  const hasTrailingSlashMessages = effectiveMessagesPath.length > 1 && effectiveMessagesPath.endsWith('/');
  const effectiveCorsExpose = resolvedPreset === 'custom'
    ? (effectiveSessionHeader && isUnifiedEndpoint)
    : (base.cors_expose_session && effectiveSessionHeader);
  const effectiveBufferingOk = resolvedPreset === 'custom'
    ? (isUnifiedEndpoint && effectiveSessionHeader)
    : base.proxy_buffering_off;

  // 9 weighted breaking-change checks (total risk weights = 100)
  const checks = [
    {
      id: 'SINGLE_ENDPOINT_TRANSPORT',
      title: 'Unified single-endpoint transport (POST/GET/DELETE /mcp)',
      passed: isUnifiedEndpoint,
      severity: isUnifiedEndpoint ? 'INFO' : 'CRITICAL',
      risk_weight: 18,
      detail: isUnifiedEndpoint
        ? `Unified endpoint configured at "${effectiveSsePath}".`
        : `Split legacy endpoints detected ("${effectiveSsePath}" + "${effectiveMessagesPath}"). Streamable HTTP (2025-06-18+) requires a single canonical endpoint (e.g. /mcp).`,
      fix: 'Consolidate GET, POST, and DELETE onto a single canonical /mcp route (no trailing slash).'
    },
    {
      id: 'NO_TRAILING_SLASH_MESSAGES',
      title: 'No trailing-slash 307/308 hazard on POST endpoint',
      passed: !hasTrailingSlashMessages,
      severity: hasTrailingSlashMessages ? 'HIGH' : 'INFO',
      risk_weight: 8,
      detail: hasTrailingSlashMessages
        ? `POST route "${effectiveMessagesPath}" ends with a trailing slash. Frameworks like Starlette/FastMCP and reverse proxies emit 307/308 redirects that can drop POST bodies or Authorization headers.`
        : `POST route "${effectiveMessagesPath}" avoids trailing-slash redirect drift.`,
      fix: 'Serve canonical /mcp with redirect_slashes=False (FastAPI/Starlette) or return 308 only from /mcp/ -> /mcp.'
    },
    {
      id: 'LEGACY_SSE_PATH_REMOVED',
      title: 'Deprecated /sse route retired or bridged behind /mcp',
      passed: !isLegacySseRoute,
      severity: isLegacySseRoute ? 'HIGH' : 'INFO',
      risk_weight: 10,
      detail: isLegacySseRoute
        ? `Legacy path naming ("${effectiveSsePath}" / "${effectiveMessagesPath}") indicates 2024-11-05 HTTP+SSE transport, which modern MCP clients deprecate in favor of Streamable HTTP.`
        : `Route paths ("${effectiveSsePath}") follow Streamable HTTP conventions.`,
      fix: 'Publish /mcp as the primary Streamable HTTP URL and optionally keep /sse as a temporary 410 Gone or dual-mode bridge.'
    },
    {
      id: 'SESSION_ID_HEADER',
      title: 'Mcp-Session-Id HTTP header replaces ?sessionId= query param',
      passed: effectiveSessionHeader,
      severity: effectiveSessionHeader ? 'INFO' : 'CRITICAL',
      risk_weight: 16,
      detail: effectiveSessionHeader
        ? 'Server issues and validates the Mcp-Session-Id HTTP header on stateful requests.'
        : 'Legacy ?sessionId= query parameter leaks session tokens into proxy access logs and breaks Streamable HTTP clients expecting the Mcp-Session-Id header.',
      fix: 'Return a cryptographically random Mcp-Session-Id header on initialize and accept it on subsequent POST/GET/DELETE requests.'
    },
    {
      id: 'PROTOCOL_VERSION_NEGOTIATION',
      title: 'MCP-Protocol-Version header validated (2025-06-18+)',
      passed: effectiveProtocolVersion,
      severity: effectiveProtocolVersion ? 'INFO' : 'HIGH',
      risk_weight: 12,
      detail: effectiveProtocolVersion
        ? 'Server checks MCP-Protocol-Version on HTTP requests for clean 2025-06-18 / 2026-06-18 negotiation.'
        : 'Missing MCP-Protocol-Version HTTP header handling causes silent incompatibilities between 2024-11-05, 2025-06-18, and 2026-06-18 clients.',
      fix: 'Inspect the MCP-Protocol-Version header (defaulting to 2025-03-26/2025-06-18 only when absent) and return HTTP 400 on unsupported versions.'
    },
    {
      id: 'DELETE_SESSION_TEARDOWN',
      title: 'Explicit DELETE /mcp session teardown supported',
      passed: effectiveDeleteSession,
      severity: effectiveDeleteSession ? 'INFO' : 'MEDIUM',
      risk_weight: 10,
      detail: effectiveDeleteSession
        ? 'DELETE /mcp endpoint supports explicit session termination (200/204 or 405).'
        : 'No DELETE handler for session cleanup; clients cannot deterministically terminate server-side sessions when closing a conversation.',
      fix: 'Implement DELETE /mcp to tear down the session referenced by Mcp-Session-Id (return 204, or 405 if stateless).'
    },
    {
      id: 'OAUTH_RFC9728_PRM',
      title: 'OAuth 2.1 + RFC 9728 Protected Resource Metadata (PRM)',
      passed: effectiveOauthPrm,
      severity: effectiveOauthPrm ? 'INFO' : 'HIGH',
      risk_weight: 12,
      detail: effectiveOauthPrm
        ? 'RFC 9728 /.well-known/oauth-protected-resource metadata and WWW-Authenticate discovery are enabled.'
        : 'Missing RFC 9728 PRM discovery prevents remote OAuth 2.1 MCP clients (Claude, ChatGPT, Cursor) from completing PKCE S256 authorization.',
      fix: 'Expose /.well-known/oauth-protected-resource with authorization_servers and resource, and return separate WWW-Authenticate challenge headers on 401.'
    },
    {
      id: 'CORS_EXPOSE_SESSION',
      title: 'CORS Access-Control-Expose-Headers exposes Mcp-Session-Id',
      passed: effectiveCorsExpose,
      severity: effectiveCorsExpose ? 'INFO' : 'MEDIUM',
      risk_weight: 8,
      detail: effectiveCorsExpose
        ? 'Browser-based MCP clients can read Mcp-Session-Id and MCP-Protocol-Version headers.'
        : 'Missing Access-Control-Expose-Headers prevents browser MCP playgrounds and Inspector UIs from reading Mcp-Session-Id across origins.',
      fix: 'Set Access-Control-Expose-Headers: Mcp-Session-Id, MCP-Protocol-Version and handle OPTIONS preflight with 204.'
    },
    {
      id: 'STREAM_RESUMABILITY_BUFFERING',
      title: 'Proxy buffering disabled & Last-Event-ID resumability ready',
      passed: effectiveBufferingOk,
      severity: effectiveBufferingOk ? 'INFO' : 'MEDIUM',
      risk_weight: 6,
      detail: effectiveBufferingOk
        ? 'Streaming responses disable proxy buffering and align with Streamable HTTP GET /mcp semantics.'
        : 'Reverse proxy buffering stalls SSE/chunked responses and drops heartbeats, causing intermittent disconnects during tool calls.',
      fix: 'Send X-Accel-Buffering: no and Cache-Control: no-cache, no-transform; in Nginx set proxy_buffering off and proxy_http_version 1.1.'
    }
  ];

  const riskScore = Math.max(
    0,
    Math.min(100, checks.reduce((sum, c) => sum + (c.passed ? 0 : c.risk_weight), 0))
  );

  let riskTier = 'LOW';
  if (riskScore >= 80) riskTier = 'CRITICAL';
  else if (riskScore >= 50) riskTier = 'HIGH';
  else if (riskScore >= 20) riskTier = 'MEDIUM';

  const verdict = riskTier === 'CRITICAL'
    ? `CRITICAL breaking-change risk (${riskScore}/100) — legacy 2024-11-05 SSE layout will break modern Streamable HTTP clients.`
    : riskTier === 'HIGH'
      ? `HIGH migration risk (${riskScore}/100) — dual-endpoint, header, or OAuth PRM gaps will block remote MCP interoperability.`
      : riskTier === 'MEDIUM'
        ? `MEDIUM migration risk (${riskScore}/100) — close remaining header/teardown/discovery gaps before retiring legacy SSE.`
        : `LOW migration risk (${riskScore}/100) — Streamable HTTP 2025-06-18+ posture is production-ready.`;

  const protocol_diff = [
    {
      dimension: 'Transport Endpoints',
      legacy_2024_11_05: `Dual endpoints: GET ${effectiveSsePath} + POST ${effectiveMessagesPath}?sessionId=...`,
      streamable_2025_06_18_plus: 'Single canonical endpoint: POST /mcp, GET /mcp, DELETE /mcp',
      impact: isUnifiedEndpoint ? 'ALIGNED' : 'BREAKING'
    },
    {
      dimension: 'Session Tracking',
      legacy_2024_11_05: 'URL query parameter (?sessionId=<id>) emitted on endpoint event',
      streamable_2025_06_18_plus: 'HTTP header: Mcp-Session-Id: <id>',
      impact: effectiveSessionHeader ? 'ALIGNED' : 'BREAKING'
    },
    {
      dimension: 'Protocol Version Negotiation',
      legacy_2024_11_05: 'JSON-RPC initialize payload only (no HTTP header)',
      streamable_2025_06_18_plus: 'HTTP header: MCP-Protocol-Version: 2025-06-18 (or 2026-06-18)',
      impact: effectiveProtocolVersion ? 'ALIGNED' : 'HIGH'
    },
    {
      dimension: 'Session Teardown',
      legacy_2024_11_05: 'Implicit TCP/SSE disconnect only',
      streamable_2025_06_18_plus: 'Explicit HTTP DELETE /mcp returning 200/204 (or 405 if stateless)',
      impact: effectiveDeleteSession ? 'ALIGNED' : 'MEDIUM'
    },
    {
      dimension: 'OAuth & Discovery',
      legacy_2024_11_05: 'Ad-hoc static Bearer / API key headers',
      streamable_2025_06_18_plus: 'OAuth 2.1 + PKCE S256 + RFC 9728 /.well-known/oauth-protected-resource',
      impact: effectiveOauthPrm ? 'ALIGNED' : 'HIGH'
    },
    {
      dimension: 'Browser CORS Exposure',
      legacy_2024_11_05: 'Basic Access-Control-Allow-Origin only',
      streamable_2025_06_18_plus: 'Access-Control-Expose-Headers: Mcp-Session-Id, MCP-Protocol-Version',
      impact: effectiveCorsExpose ? 'ALIGNED' : 'MEDIUM'
    },
    {
      dimension: 'Streaming & Proxy Hygiene',
      legacy_2024_11_05: 'Long-lived buffered SSE stream, no Last-Event-ID contract',
      streamable_2025_06_18_plus: 'On-demand SSE or JSON response with X-Accel-Buffering: no & Last-Event-ID replay',
      impact: effectiveBufferingOk ? 'ALIGNED' : 'MEDIUM'
    }
  ];

  let migration_snippet = '';
  if (resolvedStack === 'typescript') {
    migration_snippet = [
      '// Express + MCP SDK Streamable HTTP (2025-06-18+)',
      '// Replaces legacy GET ' + effectiveSsePath + ' + POST ' + effectiveMessagesPath,
      "import express from 'express';",
      "import crypto from 'node:crypto';",
      "import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';",
      '',
      'const app = express();',
      'app.use(express.json({ limit: "2mb" }));',
      'const sessions = new Map<string, StreamableHTTPServerTransport>();',
      "const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '')",
      "  .split(',')",
      "  .map((s) => s.trim().replace(/\\/+$/, ''))",
      '  .filter(Boolean);',
      '',
      'function resolveCors(req: express.Request): { allowed: boolean; headers: Record<string, string> } {',
      '  const headers: Record<string, string> = {',
      "    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',",
      "    'Access-Control-Allow-Headers': 'Content-Type, Authorization, Mcp-Session-Id, MCP-Protocol-Version, Last-Event-ID',",
      "    'Access-Control-Expose-Headers': 'Mcp-Session-Id, WWW-Authenticate, MCP-Protocol-Version'",
      '  };',
      "  if (ALLOWED_ORIGINS.length === 0 || ALLOWED_ORIGINS.includes('*')) {",
      "    headers['Access-Control-Allow-Origin'] = '*';",
      '    return { allowed: true, headers };',
      '  }',
      "  headers['Vary'] = 'Origin';",
      "  const origin = req.header('origin') || '';",
      '  if (!origin) return { allowed: true, headers }; // Allow non-browser CLI requests without Origin',
      "  const normalized = origin.replace(/\\/+$/, '').toLowerCase();",
      '  if (!ALLOWED_ORIGINS.some((o) => o.toLowerCase() === normalized)) {',
      '    return { allowed: false, headers };',
      '  }',
      "  headers['Access-Control-Allow-Origin'] = origin;",
      '  return { allowed: true, headers };',
      '}',
      '',
      'app.all(/^\\/mcp\\/+$/i, (req, res) => {',
      '  const cors = resolveCors(req);',
      '  for (const [k, v] of Object.entries(cors.headers)) res.setHeader(k, v);',
      "  if (!cors.allowed) return res.status(403).json({ error: 'origin_not_allowed' });",
      "  const qs = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';",
      "  res.setHeader('Location', `/mcp${qs}`);",
      '  return res.status(308).end(); // Permanent method-preserving relative redirect',
      '});',
      '',
      "app.get('/.well-known/oauth-protected-resource', (req, res) => {",
      '  const cors = resolveCors(req);',
      '  for (const [k, v] of Object.entries(cors.headers)) res.setHeader(k, v);',
      "  if (!cors.allowed) return res.status(403).json({ error: 'origin_not_allowed' });",
      '  res.json({',
      "    resource: 'https://mcp.example.com/mcp',",
      "    authorization_servers: ['https://auth.example.com'],",
      "    bearer_methods_supported: ['header']",
      '  });',
      '});',
      '',
      "app.all('/mcp', async (req, res) => {",
      '  const cors = resolveCors(req);',
      '  for (const [k, v] of Object.entries(cors.headers)) res.setHeader(k, v);',
      "  if (!cors.allowed) return res.status(403).json({ error: 'origin_not_allowed' });",
      "  res.setHeader('X-Accel-Buffering', 'no');",
      "  if (req.method === 'OPTIONS') return res.status(204).end();",
      '',
      "  const sid = req.header('mcp-session-id');",
      "  if (req.method === 'DELETE') {",
      '    if (sid && sessions.has(sid)) { await sessions.get(sid)!.close(); sessions.delete(sid); }',
      '    return res.status(204).end();',
      '  }',
      '',
      '  const transport = sid && sessions.has(sid)',
      '    ? sessions.get(sid)!',
      '    : new StreamableHTTPServerTransport({ sessionIdGenerator: () => crypto.randomUUID() });',
      '  if (!sid && transport.sessionId) sessions.set(transport.sessionId, transport);',
      '  await transport.handleRequest(req, res, req.body);',
      '});',
      '',
      `// Retiring legacy routes (${effectiveSsePath}, ${effectiveMessagesPath}):`,
      `app.all(['${effectiveSsePath}', '${effectiveMessagesPath}'], (_req, res) => {`,
      "  res.status(410).json({ error: 'Legacy SSE transport deprecated; migrate to POST/GET/DELETE /mcp' });",
      '});'
    ].join('\n');
  } else if (resolvedStack === 'fastapi') {
    migration_snippet = [
      '# FastAPI / Starlette Streamable HTTP (2025-06-18+)',
      `# Replaces legacy GET ${effectiveSsePath} + POST ${effectiveMessagesPath}`,
      'import os',
      'import uuid',
      'from fastapi import FastAPI, Request, Response',
      'from fastapi.responses import JSONResponse',
      '',
      'app = FastAPI(redirect_slashes=False)  # Avoid 307 redirects on /mcp and /messages/',
      'ALLOWED_ORIGINS = [s.strip().rstrip("/") for s in os.environ.get("ALLOWED_ORIGINS", "").split(",") if s.strip()]',
      'expose_headers = "Mcp-Session-Id, WWW-Authenticate, MCP-Protocol-Version"',
      'BASE_CORS = {',
      '    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",',
      '    "Access-Control-Allow-Headers": "Content-Type, Authorization, Mcp-Session-Id, MCP-Protocol-Version, Last-Event-ID",',
      '    "Access-Control-Expose-Headers": expose_headers,',
      '}',
      '',
      'def resolve_cors(req_origin: str):',
      '    headers = dict(BASE_CORS)',
      '    if not ALLOWED_ORIGINS or "*" in ALLOWED_ORIGINS:',
      '        headers["Access-Control-Allow-Origin"] = "*"',
      '        return True, headers',
      '    headers["Vary"] = "Origin"',
      '    if not req_origin:',
      '        return True, headers  # Allow non-browser CLI requests without Origin',
      '    normalized = req_origin.rstrip("/").lower()',
      '    if any(o.lower() == normalized for o in ALLOWED_ORIGINS):',
      '        headers["Access-Control-Allow-Origin"] = req_origin',
      '        return True, headers',
      '    return False, headers',
      '',
      '@app.api_route("/mcp/", methods=["GET", "POST", "DELETE", "OPTIONS"])',
      'async def redirect_mcp_slash(request: Request):',
      '    allowed, cors = resolve_cors(request.headers.get("origin", ""))',
      '    if not allowed:',
      '        return JSONResponse({"error": "origin_not_allowed"}, status_code=403, headers=cors)',
      '    qs = request.url.query',
      '    target = f"/mcp?{qs}" if qs else "/mcp"',
      '    return Response(status_code=308, headers={**cors, "Location": target})',
      '',
      '@app.get("/.well-known/oauth-protected-resource")',
      'async def prm_metadata(request: Request):',
      '    allowed, cors = resolve_cors(request.headers.get("origin", ""))',
      '    if not allowed:',
      '        return JSONResponse({"error": "origin_not_allowed"}, status_code=403, headers=cors)',
      '    return JSONResponse(',
      '        {',
      '            "resource": "https://mcp.example.com/mcp",',
      '            "authorization_servers": ["https://auth.example.com"],',
      '            "bearer_methods_supported": ["header"],',
      '        },',
      '        headers=cors,',
      '    )',
      '',
      '@app.api_route("/mcp", methods=["GET", "POST", "DELETE", "OPTIONS"])',
      'async def mcp_streamable_http(request: Request):',
      '    allowed, cors = resolve_cors(request.headers.get("origin", ""))',
      '    if not allowed:',
      '        return JSONResponse({"error": "origin_not_allowed"}, status_code=403, headers=cors)',
      '    if request.method == "OPTIONS":',
      '        return Response(status_code=204, headers=cors)',
      '    session_id = request.headers.get("mcp-session-id") or str(uuid.uuid4())',
      '    proto_ver = request.headers.get("mcp-protocol-version", "2025-06-18")',
      '    if request.method == "DELETE":',
      '        return Response(status_code=204, headers=cors)',
      '    headers = {',
      '        **cors,',
      '        "Mcp-Session-Id": session_id,',
      '        "MCP-Protocol-Version": proto_ver,',
      '        "X-Accel-Buffering": "no",',
      '        "Cache-Control": "no-cache, no-transform",',
      '    }',
      '    return JSONResponse({"jsonrpc": "2.0", "id": 1, "result": {}}, headers=headers)',
      '',
      `# Deprecate legacy SSE paths: ${effectiveSsePath} and ${effectiveMessagesPath}`,
      `@app.api_route("${effectiveSsePath}", methods=["GET"])`,
      `@app.api_route("${effectiveMessagesPath}", methods=["POST"])`,
      'async def legacy_sse_gone():',
      '    return JSONResponse({"error": "Use single canonical /mcp Streamable HTTP endpoint"}, status_code=410)'
    ].join('\n');
  } else {
    migration_snippet = [
      '# Nginx Streamable HTTP Reverse Proxy (2025-06-18+)',
      `# Replaces legacy GET ${effectiveSsePath} + POST ${effectiveMessagesPath}`,
      'location ~ ^/mcp/+$ {',
      '  absolute_redirect off;',
      '  add_header Access-Control-Allow-Origin "*" always;',
      '  add_header Access-Control-Expose-Headers "Mcp-Session-Id, WWW-Authenticate, MCP-Protocol-Version" always;',
      '  add_header Vary "Origin" always;',
      '  return 308 /mcp$is_args$args;',
      '}',
      '',
      'location = /.well-known/oauth-protected-resource {',
      '  proxy_pass http://127.0.0.1:8080;',
      '  add_header Access-Control-Allow-Origin "*" always;',
      '  add_header Access-Control-Expose-Headers "Mcp-Session-Id, WWW-Authenticate, MCP-Protocol-Version" always;',
      '  add_header Cache-Control "public, max-age=300" always;',
      '}',
      '',
      'location = /mcp {',
      '  if ($request_method = OPTIONS) {',
      '    add_header Access-Control-Allow-Origin "*" always;',
      '    add_header Access-Control-Allow-Methods "GET, POST, DELETE, OPTIONS" always;',
      '    add_header Access-Control-Allow-Headers "Content-Type, Authorization, Mcp-Session-Id, MCP-Protocol-Version, Last-Event-ID" always;',
      '    add_header Access-Control-Expose-Headers "Mcp-Session-Id, WWW-Authenticate, MCP-Protocol-Version" always;',
      '    add_header Vary "Origin" always;',
      '    return 204;',
      '  }',
      '  proxy_http_version 1.1;',
      '  proxy_set_header Connection "";',
      '  proxy_buffering off;',
      '  proxy_request_buffering off;',
      '  proxy_read_timeout 300s;',
      '  add_header X-Accel-Buffering "no" always;',
      '  add_header Cache-Control "no-cache, no-transform" always;',
      '  add_header Access-Control-Allow-Origin "*" always;',
      '  add_header Access-Control-Allow-Methods "GET, POST, DELETE, OPTIONS" always;',
      '  add_header Access-Control-Allow-Headers "Content-Type, Authorization, Mcp-Session-Id, MCP-Protocol-Version, Last-Event-ID" always;',
      '  add_header Access-Control-Expose-Headers "Mcp-Session-Id, WWW-Authenticate, MCP-Protocol-Version" always;',
      '  add_header Vary "Origin" always;',
      '  proxy_pass http://127.0.0.1:8080;',
      '}',
      '',
      `# Retire legacy routes (${effectiveSsePath}, ${effectiveMessagesPath})`,
      `location = ${effectiveSsePath} { return 410; }`,
      `location = ${effectiveMessagesPath} { return 410; }`
    ].join('\n');
  }

  const checksPassed = checks.filter((c) => c.passed).length;
  const breakingIssues = checks.length - checksPassed;

  // Additive non-scoring advisory checks (never alter risk_score, risk_tier, verdict, checks, or summary)
  const ssrfEndpointUrl = typeof endpoint_url === 'string' && endpoint_url.trim() ? endpoint_url.trim() : null;
  const ssrfResourceUrl = typeof resource_url === 'string' && resource_url.trim() ? resource_url.trim() : null;
  const ssrfIssuerUrl = typeof issuer_url === 'string' && issuer_url.trim() ? issuer_url.trim() : null;
  const ssrfMetadataCheck = evaluateSsrfMetadataTargetAdvisory({
    targetUrl: ssrfEndpointUrl,
    prmResource: ssrfResourceUrl,
    prmAuthorizationServers: ssrfIssuerUrl ? [ssrfIssuerUrl] : []
  });
  const advisoryChecks = [ssrfMetadataCheck];
  const advisoryWarnings = advisoryChecks.filter((c) => c.status === 'FAIL');

  return {
    preset: resolvedPreset,
    label: base.label,
    stack: resolvedStack,
    sse_path: effectiveSsePath,
    messages_path: effectiveMessagesPath,
    flags: {
      has_session_header: effectiveSessionHeader,
      has_protocol_version: effectiveProtocolVersion,
      has_delete_session: effectiveDeleteSession,
      has_oauth_prm: effectiveOauthPrm
    },
    risk_score: riskScore,
    risk_tier: riskTier,
    verdict,
    protocol_diff,
    checks,
    migration_snippet,
    advisoryChecks,
    advisoryWarnings,
    summary: {
      message: `${riskTier} risk (${riskScore}/100) — ${checksPassed}/${checks.length} Streamable HTTP checks passed for "${resolvedPreset}" (stack: ${resolvedStack}, ${breakingIssues} breaking/gap item(s)).`,
      preset: resolvedPreset,
      stack: resolvedStack,
      risk_score: riskScore,
      risk_tier: riskTier,
      checks_passed: checksPassed,
      checks_total: checks.length,
      breaking_issues: breakingIssues
    }
  };
}

function designMcpOauthScopes({ preset, tools, resource_url, stack, authorization_server }) {
  const ALLOWED_PRESETS = [
    'saas_billing',
    'github_ops',
    'db_rw',
    'healthcare_pii',
    'multitenant_admin',
    'custom'
  ];
  const ALLOWED_STACKS = ['express', 'cloudflare', 'fastapi'];

  const PRESETS = {
    saas_billing: {
      label: 'SaaS Billing MCP',
      resource_url: 'https://billing-mcp.example.com/mcp',
      issuer: 'https://auth.example.com',
      acr: 'phr',
      maxAge: 300,
      challengeTool: 'issue_refund',
      tools: [
        { name: 'list_invoices', readOnlyHint: true, destructiveHint: false, stepUp: false, scopes: ['invoices:read'] },
        { name: 'get_subscription', readOnlyHint: true, destructiveHint: false, stepUp: false, scopes: ['billing:read'] },
        { name: 'update_billing_email', readOnlyHint: false, destructiveHint: false, stepUp: false, scopes: ['billing:write'] },
        { name: 'issue_refund', readOnlyHint: false, destructiveHint: true, stepUp: true, scopes: ['refunds:execute'] },
        { name: 'cancel_subscription', readOnlyHint: false, destructiveHint: true, stepUp: true, scopes: ['subscriptions:cancel'] }
      ]
    },
    github_ops: {
      label: 'GitHub / Repo Ops MCP',
      resource_url: 'https://repo-mcp.example.com/mcp',
      issuer: 'https://github.example.com/login/oauth',
      acr: 'urn:mfa:webauthn',
      maxAge: 600,
      challengeTool: 'delete_branch',
      tools: [
        { name: 'search_repositories', readOnlyHint: true, destructiveHint: false, stepUp: false, scopes: ['repo:read'] },
        { name: 'create_issue_comment', readOnlyHint: false, destructiveHint: false, stepUp: false, scopes: ['issues:write'] },
        { name: 'merge_pull_request', readOnlyHint: false, destructiveHint: false, stepUp: false, scopes: ['pull_requests:write'] },
        { name: 'trigger_deploy_workflow', readOnlyHint: false, destructiveHint: true, stepUp: false, scopes: ['repo:admin'] },
        { name: 'delete_branch', readOnlyHint: false, destructiveHint: true, stepUp: false, scopes: ['repo:admin'] }
      ]
    },
    db_rw: {
      label: 'Database Read/Write MCP',
      resource_url: 'https://sql-mcp.example.com/mcp',
      issuer: 'https://idp.example.com/oauth2/default',
      acr: 'phr',
      maxAge: 180,
      challengeTool: 'drop_staging_table',
      tools: [
        { name: 'describe_schema', readOnlyHint: true, destructiveHint: false, stepUp: false, scopes: ['db:rw'] },
        { name: 'run_select_query', readOnlyHint: true, destructiveHint: false, stepUp: false, scopes: ['db:rw'] },
        { name: 'insert_audit_note', readOnlyHint: false, destructiveHint: false, stepUp: false, scopes: ['db:rows:write'] },
        { name: 'apply_ddl_migration', readOnlyHint: false, destructiveHint: true, stepUp: false, scopes: ['db:rw'] },
        { name: 'drop_staging_table', readOnlyHint: false, destructiveHint: true, stepUp: true, scopes: ['db:ddl:delete'] }
      ]
    },
    healthcare_pii: {
      label: 'Healthcare / PII Audit MCP',
      resource_url: 'https://health-mcp.example.com/mcp',
      issuer: 'https://sso.health.example.com',
      acr: 'ial2_aal2',
      maxAge: 120,
      challengeTool: 'export_decrypted_pii',
      tools: [
        { name: 'get_deidentified_summary', readOnlyHint: true, destructiveHint: false, stepUp: false, scopes: ['records:summary:read'] },
        { name: 'list_consent_events', readOnlyHint: true, destructiveHint: false, stepUp: false, scopes: ['consent:read'] },
        { name: 'export_decrypted_pii', readOnlyHint: true, destructiveHint: false, stepUp: true, scopes: ['pii:decrypt', 'audit:export'] },
        { name: 'revoke_patient_consent', readOnlyHint: false, destructiveHint: true, stepUp: false, scopes: ['consent:revoke'] },
        { name: 'purge_archived_record', readOnlyHint: false, destructiveHint: true, stepUp: true, scopes: ['records:purge'] }
      ]
    },
    multitenant_admin: {
      label: 'Multi-Tenant Admin MCP',
      resource_url: 'https://admin-mcp.example.com/mcp',
      issuer: 'https://auth.enterprise.example.com',
      acr: 'phrh',
      maxAge: 120,
      challengeTool: 'delete_tenant',
      tools: [
        { name: 'list_tenants', readOnlyHint: true, destructiveHint: false, stepUp: false, scopes: ['tenants:read'] },
        { name: 'invite_workspace_user', readOnlyHint: false, destructiveHint: false, stepUp: false, scopes: ['users:invite'] },
        { name: 'assign_org_role', readOnlyHint: false, destructiveHint: false, stepUp: false, scopes: ['admin:all'] },
        { name: 'impersonate_tenant_user', readOnlyHint: false, destructiveHint: true, stepUp: false, scopes: ['*'] },
        { name: 'delete_tenant', readOnlyHint: false, destructiveHint: true, stepUp: false, scopes: ['admin:all'] }
      ]
    },
    custom: {
      label: 'Custom MCP Scope Matrix',
      resource_url: 'https://mcp.example.com/mcp',
      issuer: 'https://auth.example.com',
      acr: 'phr',
      maxAge: 300,
      challengeTool: null,
      tools: []
    }
  };

  const hasPreset = preset !== undefined && preset !== null && String(preset).trim() !== '';
  const hasTools = tools !== undefined && tools !== null;
  if (!hasPreset && !hasTools) {
    throw new Error('Provide preset or a custom tools array.');
  }

  const resolvedPreset = hasPreset ? String(preset).trim().toLowerCase() : 'custom';
  if (!ALLOWED_PRESETS.includes(resolvedPreset)) {
    throw new Error(`Invalid preset "${preset}". Allowed values: ${ALLOWED_PRESETS.join(', ')}.`);
  }

  const resolvedStack = (stack !== undefined && stack !== null && String(stack).trim() !== '')
    ? String(stack).trim().toLowerCase()
    : 'express';
  if (!ALLOWED_STACKS.includes(resolvedStack)) {
    throw new Error(`Invalid stack "${stack}". Allowed values: ${ALLOWED_STACKS.join(', ')}.`);
  }

  if (resolvedPreset === 'custom' && !hasTools) {
    throw new Error('Preset "custom" requires a non-empty tools array.');
  }

  const parseScopeTokens = (raw) => {
    const tokens = [];
    if (Array.isArray(raw)) {
      for (const item of raw) {
        if (typeof item !== 'string') {
          throw new Error('Each entry in tool.scopes must be a string.');
        }
        for (const tok of item.split(/[\s,]+/)) {
          const clean = tok.trim();
          if (clean) tokens.push(clean);
        }
      }
    } else if (typeof raw === 'string') {
      for (const tok of raw.split(/[\s,]+/)) {
        const clean = tok.trim();
        if (clean) tokens.push(clean);
      }
    } else if (raw !== undefined && raw !== null) {
      throw new Error('tool.scopes must be an array of strings or a space-separated string.');
    }
    return [...new Set(tokens)];
  };

  const readBoolAlias = (obj, primary, alias, toolName) => {
    const raw = obj[primary] !== undefined ? obj[primary] : obj[alias];
    if (raw === undefined || raw === null) return false;
    if (typeof raw !== 'boolean') {
      throw new Error(`Tool "${toolName}" field "${primary}" must be a boolean.`);
    }
    return raw;
  };

  const base = PRESETS[resolvedPreset];

  let normalizedTools;
  if (hasTools) {
    if (!Array.isArray(tools) || tools.length === 0) {
      throw new Error('tools must be a non-empty array of tool objects.');
    }
    if (tools.length > 100) {
      throw new Error('tools exceeds maximum length of 100 items.');
    }
    normalizedTools = tools.map((entry, idx) => {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
        throw new Error(`tools[${idx}] must be an object.`);
      }
      const rawName = typeof entry.name === 'string' ? entry.name.trim() : '';
      if (!rawName) {
        throw new Error(`tools[${idx}].name is required and must be a non-empty string.`);
      }
      if (rawName.length > 120) {
        throw new Error(`tools[${idx}].name exceeds maximum length of 120 characters.`);
      }
      return {
        name: rawName,
        scopes: parseScopeTokens(entry.scopes),
        readOnlyHint: readBoolAlias(entry, 'readOnlyHint', 'readOnly', rawName),
        destructiveHint: readBoolAlias(entry, 'destructiveHint', 'destructive', rawName),
        stepUp: readBoolAlias(entry, 'stepUp', 'step_up', rawName)
      };
    });
  } else {
    normalizedTools = base.tools.map((t) => ({
      name: t.name,
      scopes: [...t.scopes],
      readOnlyHint: t.readOnlyHint,
      destructiveHint: t.destructiveHint,
      stepUp: t.stepUp
    }));
  }

  let effectiveResourceRaw = base.resource_url;
  if (resource_url !== undefined && resource_url !== null && String(resource_url).trim() !== '') {
    if (typeof resource_url !== 'string') {
      throw new Error('resource_url must be a valid http(s) URL string.');
    }
    effectiveResourceRaw = resource_url.trim();
    if (effectiveResourceRaw.length > 300 || /[\s"'`<>\\\x00-\x1f\x7f]/.test(effectiveResourceRaw)) {
      throw new Error(`Invalid resource_url "${effectiveResourceRaw}".`);
    }
  }
  let resUrlObj;
  try {
    resUrlObj = new URL(effectiveResourceRaw);
  } catch {
    const zoneMatch = effectiveResourceRaw.match(/^(https?):\/\/(\[[0-9a-f:.]+%(?:25)?[a-z0-9_.-]+\](?::\d+)?)(\/[^?#]*)?(?:[?#].*)?$/i);
    if (zoneMatch) {
      const proto = `${zoneMatch[1].toLowerCase()}:`;
      resUrlObj = {
        protocol: proto,
        origin: `${proto}//${zoneMatch[2]}`,
        pathname: zoneMatch[3] || '/'
      };
    } else {
      throw new Error(`Invalid resource_url "${effectiveResourceRaw}". Must be a valid http(s) URL.`);
    }
  }
  if (resUrlObj.protocol !== 'https:' && resUrlObj.protocol !== 'http:') {
    throw new Error(`Invalid resource_url protocol "${resUrlObj.protocol}". Use https:// (or http:// to trigger non-HTTPS lint warning).`);
  }
  const epPath = resUrlObj.pathname.replace(/\/+$/, '') || '/mcp';
  const canonicalResource = `${resUrlObj.origin}${epPath}`;
  const prmUrl = `${resUrlObj.origin}/.well-known/oauth-protected-resource${epPath}`;

  const isWildcard = (s) => s === '*' || s === 'all' || s === 'full' || s.includes('*');
  const isAdminAll = (s) => /^(admin|root|superuser|superadmin|admin:all|all:admin|.*:admin|.*:superuser)$/i.test(s);
  const isWriteNamedScope = (s) => /(:rw|:readwrite|:write|:delete|:cancel|:execute|:admin|:purge|:revoke)$/i.test(s);

  const findings = [];
  let score = 100;
  const uniqueScopeSet = new Set();
  const readScopeMap = new Map();
  const writeScopeMap = new Map();
  const wildcardFound = [];
  const adminFound = [];
  const missingStepUp = [];
  const emptyScopeTools = [];
  const contradictionTools = [];
  const writeNameOnRead = [];
  const nonNamespaced = [];
  const oversizedTools = [];

  for (const t of normalizedTools) {
    if (t.scopes.length === 0) emptyScopeTools.push(t.name);
    if (t.readOnlyHint && t.destructiveHint) contradictionTools.push(t.name);
    if (t.destructiveHint && !t.stepUp) missingStepUp.push(t.name);
    if (t.scopes.length > 3) oversizedTools.push(`${t.name} (${t.scopes.length})`);

    for (const s of t.scopes) {
      uniqueScopeSet.add(s);
      if (isWildcard(s)) wildcardFound.push(`${t.name} -> ${s}`);
      else if (isAdminAll(s)) adminFound.push(`${t.name} -> ${s}`);
      if (!isWildcard(s) && !s.includes(':') && !s.includes('.') && !s.includes('/')) {
        nonNamespaced.push(s);
      }
      if (t.readOnlyHint && !t.destructiveHint) {
        if (!readScopeMap.has(s)) readScopeMap.set(s, []);
        readScopeMap.get(s).push(t.name);
        if (isWriteNamedScope(s) || isAdminAll(s)) {
          writeNameOnRead.push(`${t.name} -> ${s}`);
        }
      } else {
        if (!writeScopeMap.has(s)) writeScopeMap.set(s, []);
        writeScopeMap.get(s).push(t.name);
      }
    }
  }

  const uniqueScopes = [...uniqueScopeSet].sort();
  const sharedScopes = [];
  for (const s of uniqueScopes) {
    if (readScopeMap.has(s) && writeScopeMap.has(s)) {
      sharedScopes.push(`${s} (read: ${readScopeMap.get(s).join(', ')} | write: ${writeScopeMap.get(s).join(', ')})`);
    }
  }

  if (wildcardFound.length > 0) {
    score -= 35;
    findings.push({
      level: 'fail',
      code: 'WILDCARD_SCOPE',
      title: 'Wildcard scope detected (*)',
      detail: `Remove wildcard grants immediately (${wildcardFound.join('; ')}). Wildcard scopes bypass RFC 9728 least privilege and grant full blast radius on prompt injection.`
    });
  }
  if (adminFound.length > 0) {
    score -= 22;
    findings.push({
      level: 'fail',
      code: 'OVERBROAD_ADMIN_SCOPE',
      title: 'Overbroad admin scope detected',
      detail: `Replace coarse admin grants (${adminFound.join('; ')}) with narrow resource:action scopes (e.g., roles:assign, deploy:trigger).`
    });
  }
  if (emptyScopeTools.length > 0) {
    score -= 18;
    findings.push({
      level: 'fail',
      code: 'EMPTY_SCOPE',
      title: 'Tool missing required OAuth scope',
      detail: `Assign at least one explicit scope to: ${emptyScopeTools.join(', ')}.`
    });
  }
  if (contradictionTools.length > 0) {
    score -= 15;
    findings.push({
      level: 'fail',
      code: 'CONTRADICTORY_HINTS',
      title: 'Contradictory tool hints (readOnlyHint + destructiveHint)',
      detail: `A tool cannot be both read-only and destructive: ${contradictionTools.join(', ')}.`
    });
  }
  if (sharedScopes.length > 0) {
    const ded = Math.min(24, sharedScopes.length * 14);
    score -= ded;
    findings.push({
      level: 'fail',
      code: 'SHARED_READ_WRITE_SCOPE',
      title: 'Shared scope across read-only and write/destructive tools',
      detail: `Split read vs write scopes so read tokens cannot mutate state: ${sharedScopes.join('; ')}.`
    });
  }
  if (missingStepUp.length > 0) {
    const suDed = Math.min(20, missingStepUp.length * 10);
    score -= suDed;
    findings.push({
      level: 'warn',
      code: 'MISSING_STEP_UP_AUTH',
      title: 'Destructive tool missing step-up authentication',
      detail: `Enable step-up auth (acr_values / max_age) on destructiveHint tools: ${missingStepUp.join(', ')}.`
    });
  }
  if (writeNameOnRead.length > 0) {
    score -= 10;
    findings.push({
      level: 'warn',
      code: 'WRITE_SCOPE_ON_READ_TOOL',
      title: 'Write/rw-named scope on readOnlyHint tool',
      detail: `Avoid misleading scope grants on read-only tools: ${writeNameOnRead.join('; ')}.`
    });
  }
  if (nonNamespaced.length > 0) {
    score -= 5;
    findings.push({
      level: 'warn',
      code: 'UNNAMESPACED_SCOPE',
      title: 'Unnamespaced scope token',
      detail: `Prefer domain:action naming (e.g., billing:read) for: ${[...new Set(nonNamespaced)].join(', ')}.`
    });
  }
  if (uniqueScopes.length > 12 || oversizedTools.length > 0) {
    score -= 6;
    findings.push({
      level: 'warn',
      code: 'SCOPE_SPRAWL',
      title: 'Scope sprawl warning',
      detail: `${uniqueScopes.length} unique scopes mapped${oversizedTools.length > 0 ? `; tools requiring >3 scopes: ${oversizedTools.join(', ')}` : ''}. Keep scopes concise for consent UX.`
    });
  }
  if (resUrlObj.protocol !== 'https:') {
    score -= 10;
    findings.push({
      level: 'warn',
      code: 'NON_HTTPS_RESOURCE',
      title: 'Non-HTTPS resource URI',
      detail: `Production RFC 9728 / OAuth 2.1 MCP endpoints must use https:// (found ${resUrlObj.protocol}).`
    });
  }

  if (findings.length === 0) {
    findings.push({
      level: 'pass',
      code: 'LEAST_PRIVILEGE_PASS',
      title: 'Strict least-privilege matrix passed',
      detail: `All ${normalizedTools.length} tools have isolated, namespaced scopes with zero wildcards, zero shared read/write scopes, and step-up auth on every destructive tool.`
    });
  } else if (!findings.some((f) => f.level === 'fail')) {
    findings.push({
      level: 'pass',
      code: 'NO_CRITICAL_DEFECTS',
      title: 'Zero critical wildcard or shared-scope violations',
      detail: 'No *, admin:all, empty-scope, or read/write overlap defects found. Resolve the remaining warnings for a 100/100 score.'
    });
  }

  score = Math.max(0, Math.min(100, score));
  const rating = score >= 90 ? 'STRONG' : (score >= 70 ? 'MODERATE' : (score >= 45 ? 'WEAK' : 'CRITICAL'));
  const fails = findings.filter((f) => f.level === 'fail').length;
  const warns = findings.filter((f) => f.level === 'warn').length;
  const scopes_supported = uniqueScopes.filter((s) => !isWildcard(s));

  const targetTool =
    (base.challengeTool && normalizedTools.find((t) => t.name === base.challengeTool))
    || normalizedTools.find((t) => t.destructiveHint && t.stepUp)
    || normalizedTools.find((t) => t.destructiveHint)
    || normalizedTools[0];
  const challengeScopes = targetTool.scopes.length > 0 ? targetTool.scopes : ['resource:write'];

  // Single RFC 6750 / RFC 9728 Bearer challenge (never comma-join multiple challenges).
  const wwwParts = [
    'error="insufficient_scope"',
    `scope="${challengeScopes.join(' ')}"`,
    `resource_metadata="${prmUrl}"`
  ];
  if (targetTool.stepUp && base.acr) wwwParts.push(`acr_values="${base.acr}"`);
  if (targetTool.stepUp && base.maxAge > 0) wwwParts.push(`max_age=${base.maxAge}`);
  const step_up_403_header = `WWW-Authenticate: Bearer ${wwwParts.join(', ')}`;

  const prm_scopes_fragment = {
    resource: canonicalResource,
    authorization_servers: [base.issuer],
    bearer_methods_supported: ['header'],
    scopes_supported,
    resource_documentation: `${canonicalResource.replace(/\/mcp$/, '')}/docs/mcp-scopes`
  };
  if (wildcardFound.length > 0) {
    prm_scopes_fragment._lint_warning = 'Wildcard scope omitted from PRM scopes_supported; fix matrix before publishing.';
  }

  const toolPolicyMap = {};
  for (const t of normalizedTools) {
    toolPolicyMap[t.name] = {
      scopes: t.scopes,
      stepUp: t.stepUp
    };
  }
  const policyJsonJs = JSON.stringify(toolPolicyMap, null, 2);

  let enforcement_snippet = '';
  if (resolvedStack === 'express') {
    enforcement_snippet = [
      '// Express / Node 22 — RFC 9728 Least-Privilege Scope & Step-Up Auth Guard',
      `const PRM_URL = ${JSON.stringify(prmUrl)};`,
      `const REQUIRED_ACR = ${JSON.stringify(base.acr)};`,
      `const STEP_UP_MAX_AGE = ${base.maxAge};`,
      `const TOOL_SCOPES = ${policyJsonJs};`,
      'const EXPOSE_HEADERS = "WWW-Authenticate, Mcp-Session-Id, MCP-Protocol-Version";',
      'const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "")',
      '  .split(",")',
      '  .map((s) => s.trim().replace(/\\/+$/, ""))',
      '  .filter(Boolean);',
      '',
      'export function resolveCors(req) {',
      '  const headers = { "Access-Control-Expose-Headers": EXPOSE_HEADERS };',
      '  if (ALLOWED_ORIGINS.length === 0 || ALLOWED_ORIGINS.includes("*")) {',
      '    headers["Access-Control-Allow-Origin"] = "*";',
      '    return { allowed: true, headers };',
      '  }',
      '  headers["Vary"] = "Origin";',
      '  const origin = req?.headers?.origin || "";',
      '  if (!origin) return { allowed: true, headers }; // Allow non-browser CLI requests without Origin',
      '  const normalized = origin.replace(/\\/+$/, "").toLowerCase();',
      '  if (!ALLOWED_ORIGINS.some((o) => o.toLowerCase() === normalized)) {',
      '    return { allowed: false, headers };',
      '  }',
      '  headers["Access-Control-Allow-Origin"] = origin;',
      '  return { allowed: true, headers };',
      '}',
      '',
      'export function requireToolScope(toolName, claims, res, req) {',
      '  if (req) {',
      '    const cors = resolveCors(req);',
      '    for (const [k, v] of Object.entries(cors.headers)) res.setHeader(k, v);',
      '    if (!cors.allowed) {',
      '      res.setHeader("Cache-Control", "no-store");',
      '      return res.status(403).json({ error: "origin_not_allowed" });',
      '    }',
      '  }',
      '  const policy = TOOL_SCOPES[toolName];',
      '  if (!policy) {',
      '    res.setHeader("Cache-Control", "no-store");',
      '    return res.status(403).json({ error: "unknown_tool" });',
      '  }',
      '  const held = new Set(String(claims?.scope || "").split(/\\s+/).filter(Boolean));',
      '  const missing = policy.scopes.filter((s) => !held.has(s));',
      '  const authAge = claims?.auth_time ? Math.floor(Date.now() / 1000) - Number(claims.auth_time) : Infinity;',
      '  const stepUpMissing = policy.stepUp && (claims?.acr !== REQUIRED_ACR || authAge > STEP_UP_MAX_AGE);',
      '  if (missing.length > 0 || stepUpMissing) {',
      '    // Single clean RFC 9728 Bearer challenge (no comma-joined duplicate challenges)',
      '    const params = [',
      '      \'error="insufficient_scope"\',',
      '      `scope="${policy.scopes.join(" ")}"`,',
      '      `resource_metadata="${PRM_URL}"`,',
      '      ...(policy.stepUp ? [`acr_values="${REQUIRED_ACR}"`, `max_age=${STEP_UP_MAX_AGE}`] : [])',
      '    ];',
      '    res.setHeader("WWW-Authenticate", `Bearer ${params.join(", ")}`);',
      '    res.setHeader("Access-Control-Expose-Headers", "WWW-Authenticate, Mcp-Session-Id, MCP-Protocol-Version");',
      '    res.setHeader("Cache-Control", "no-store");',
      '    return res.status(403).json({ error: "insufficient_scope", tool: toolName, missing_scopes: missing, step_up_required: policy.stepUp });',
      '  }',
      '  return null;',
      '}'
    ].join('\n');
  } else if (resolvedStack === 'cloudflare') {
    enforcement_snippet = [
      '// Cloudflare Worker (TS) — RFC 9728 Least-Privilege Scope & Step-Up Auth Guard',
      `const PRM_URL = ${JSON.stringify(prmUrl)};`,
      `const REQUIRED_ACR = ${JSON.stringify(base.acr)};`,
      `const STEP_UP_MAX_AGE = ${base.maxAge};`,
      `const TOOL_SCOPES: Record<string, { scopes: string[]; stepUp: boolean }> = ${policyJsonJs};`,
      'const EXPOSE_HEADERS = "WWW-Authenticate, Mcp-Session-Id, MCP-Protocol-Version";',
      '',
      'export interface CorsEnv {',
      '  ALLOWED_ORIGINS?: string; // Optional comma-separated allowlist (unset = "*")',
      '}',
      '',
      'export function resolveCors(req: Request, env: CorsEnv = {}): { allowed: boolean; headers: Record<string, string> } {',
      '  const allowList = (env.ALLOWED_ORIGINS ?? "").split(",").map((s) => s.trim().replace(/\\/+$/, "")).filter(Boolean);',
      '  const headers: Record<string, string> = { "Access-Control-Expose-Headers": EXPOSE_HEADERS };',
      '  if (allowList.length === 0 || allowList.includes("*")) {',
      '    headers["Access-Control-Allow-Origin"] = "*";',
      '    return { allowed: true, headers };',
      '  }',
      '  headers["Vary"] = "Origin";',
      '  const origin = req.headers.get("Origin") ?? "";',
      '  if (!origin) return { allowed: true, headers }; // Allow non-browser CLI requests without Origin',
      '  const normalized = origin.replace(/\\/+$/, "").toLowerCase();',
      '  if (!allowList.some((o) => o.toLowerCase() === normalized)) {',
      '    return { allowed: false, headers };',
      '  }',
      '  headers["Access-Control-Allow-Origin"] = origin;',
      '  return { allowed: true, headers };',
      '}',
      '',
      'export function enforceToolScope(',
      '  toolName: string,',
      '  claims: { scope?: string; acr?: string; auth_time?: number },',
      '  req?: Request,',
      '  env: CorsEnv = {}',
      '): Response | null {',
      '  const cors = req ? resolveCors(req, env) : null;',
      '  if (cors && !cors.allowed) {',
      '    return Response.json(',
      '      { error: "origin_not_allowed" },',
      '      { status: 403, headers: { ...cors.headers, "Cache-Control": "no-store" } }',
      '    );',
      '  }',
      '  const policy = TOOL_SCOPES[toolName];',
      '  if (!policy) {',
      '    return Response.json(',
      '      { error: "unknown_tool" },',
      '      { status: 403, headers: { ...(cors?.headers ?? {}), "Cache-Control": "no-store" } }',
      '    );',
      '  }',
      '  const held = new Set((claims.scope ?? "").split(/\\s+/).filter(Boolean));',
      '  const missing = policy.scopes.filter((s) => !held.has(s));',
      '  const authAge = claims.auth_time ? Math.floor(Date.now() / 1000) - claims.auth_time : Infinity;',
      '  const stepUpMissing = policy.stepUp && (claims.acr !== REQUIRED_ACR || authAge > STEP_UP_MAX_AGE);',
      '  if (missing.length > 0 || stepUpMissing) {',
      '    const params = [',
      '      \'error="insufficient_scope"\',',
      '      `scope="${policy.scopes.join(" ")}"`,',
      '      `resource_metadata="${PRM_URL}"`,',
      '      ...(policy.stepUp ? [`acr_values="${REQUIRED_ACR}"`, `max_age=${STEP_UP_MAX_AGE}`] : [])',
      '    ];',
      '    return Response.json(',
      '      { error: "insufficient_scope", tool: toolName, missing_scopes: missing, step_up_required: policy.stepUp },',
      '      {',
      '        status: 403,',
      '        headers: {',
      '          ...(cors?.headers ?? {}),',
      '          "WWW-Authenticate": `Bearer ${params.join(", ")}`,',
      '          "Access-Control-Expose-Headers": "WWW-Authenticate, Mcp-Session-Id, MCP-Protocol-Version",',
      '          "Cache-Control": "no-store"',
      '        }',
      '      }',
      '    );',
      '  }',
      '  return null;',
      '}'
    ].join('\n');
  } else {
    const pyPolicyLines = normalizedTools.map(
      (t) => `    ${JSON.stringify(t.name)}: {"scopes": ${JSON.stringify(t.scopes)}, "step_up": ${t.stepUp ? 'True' : 'False'}},`
    );
    enforcement_snippet = [
      '# FastAPI / Python — RFC 9728 Least-Privilege Scope & Step-Up Auth Guard',
      'import os',
      'import time',
      'from fastapi.responses import JSONResponse',
      '',
      `PRM_URL = ${JSON.stringify(prmUrl)}`,
      `REQUIRED_ACR = ${JSON.stringify(base.acr)}`,
      `STEP_UP_MAX_AGE = ${base.maxAge}`,
      'EXPOSE_HEADERS = "WWW-Authenticate, Mcp-Session-Id, MCP-Protocol-Version"',
      'ALLOWED_ORIGINS = [s.strip().rstrip("/") for s in os.environ.get("ALLOWED_ORIGINS", "").split(",") if s.strip()]',
      'TOOL_SCOPES = {',
      ...pyPolicyLines,
      '}',
      '',
      'def resolve_cors(req_origin: str) -> tuple[bool, dict[str, str]]:',
      '    headers = {"Access-Control-Expose-Headers": EXPOSE_HEADERS}',
      '    if not ALLOWED_ORIGINS or "*" in ALLOWED_ORIGINS:',
      '        headers["Access-Control-Allow-Origin"] = "*"',
      '        return True, headers',
      '    headers["Vary"] = "Origin"',
      '    if not req_origin:',
      '        return True, headers  # Allow non-browser CLI requests without Origin',
      '    normalized = req_origin.rstrip("/").lower()',
      '    if any(o.lower() == normalized for o in ALLOWED_ORIGINS):',
      '        headers["Access-Control-Allow-Origin"] = req_origin',
      '        return True, headers',
      '    return False, headers',
      '',
      'def enforce_tool_scope(tool_name: str, claims: dict, req_origin: str | None = None) -> JSONResponse | None:',
      '    cors_headers: dict[str, str] = {}',
      '    if req_origin is not None:',
      '        allowed, cors_headers = resolve_cors(req_origin)',
      '        if not allowed:',
      '            return JSONResponse(',
      '                {"error": "origin_not_allowed"},',
      '                status_code=403,',
      '                headers={**cors_headers, "Cache-Control": "no-store"},',
      '            )',
      '    policy = TOOL_SCOPES.get(tool_name)',
      '    if not policy:',
      '        return JSONResponse(',
      '            {"error": "unknown_tool"},',
      '            status_code=403,',
      '            headers={**cors_headers, "Cache-Control": "no-store"},',
      '        )',
      '    held = set(str(claims.get("scope", "")).split())',
      '    missing = [s for s in policy["scopes"] if s not in held]',
      '    auth_age = time.time() - float(claims.get("auth_time", 0)) if claims.get("auth_time") else float("inf")',
      '    step_up_missing = policy["step_up"] and (claims.get("acr") != REQUIRED_ACR or auth_age > STEP_UP_MAX_AGE)',
      '    if missing or step_up_missing:',
      '        scope_str = " ".join(policy["scopes"])',
      '        parts = [',
      '            \'error="insufficient_scope"\',',
      '            f\'scope="{scope_str}"\',',
      '            f\'resource_metadata="{PRM_URL}"\',',
      '        ]',
      '        if policy["step_up"]:',
      '            parts.extend([f\'acr_values="{REQUIRED_ACR}"\', f"max_age={STEP_UP_MAX_AGE}"])',
      '        headers = {',
      '            **cors_headers,',
      '            "WWW-Authenticate": "Bearer " + ", ".join(parts),',
      '            "Access-Control-Expose-Headers": "WWW-Authenticate, Mcp-Session-Id, MCP-Protocol-Version",',
      '            "Cache-Control": "no-store",',
      '        }',
      '        return JSONResponse(',
      '            {"error": "insufficient_scope", "tool": tool_name, "missing_scopes": missing, "step_up_required": policy["step_up"]},',
      '            status_code=403,',
      '            headers=headers,',
      '        )',
      '    return None'
    ].join('\n');
  }

  // Additive non-scoring advisory checks (never alter core score or rating)
  const ssrfAuthServers = [];
  if (typeof authorization_server === 'string' && authorization_server.trim()) {
    ssrfAuthServers.push(authorization_server.trim());
  } else if (base.issuer) {
    ssrfAuthServers.push(base.issuer);
  }
  const ssrfMetadataCheck = evaluateSsrfMetadataTargetAdvisory({
    prmResource: canonicalResource,
    prmAuthorizationServers: ssrfAuthServers
  });
  const advisoryChecks = [ssrfMetadataCheck];
  const advisoryWarnings = advisoryChecks.filter((c) => c.status === 'FAIL');

  return {
    preset: resolvedPreset,
    label: base.label,
    stack: resolvedStack,
    resource_url: canonicalResource,
    prm_url: prmUrl,
    score,
    rating,
    challenge_tool: targetTool.name,
    scopes_supported,
    prm_scopes_fragment,
    step_up_403_header,
    findings,
    advisoryChecks,
    advisoryWarnings,
    enforcement_snippet,
    tools_analyzed: normalizedTools,
    summary: {
      message: `${rating} (${score}/100) — ${normalizedTools.length} tools, ${scopes_supported.length} supported scope(s), ${fails} fail(s), ${warns} warning(s) for "${resolvedPreset}" (stack: ${resolvedStack}).`,
      preset: resolvedPreset,
      stack: resolvedStack,
      score,
      rating,
      tools_count: normalizedTools.length,
      scopes_count: scopes_supported.length,
      fails,
      warns
    }
  };
}

function classifyBlockedSsrfHost(rawHost) {
  const h = String(rawHost || '').trim().toLowerCase().replace(/^\[|\]$/g, '').replace(/\.+$/, '');
  if (!h) return { blocked: true, reason: 'empty_host' };

  const classifyIpv4 = (ip) => {
    const m = ip.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (!m) return null;
    const parts = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
    if (parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
    const [a, b] = parts;
    if (a === 0) return 'unspecified_ipv4';
    if (a === 127) return 'loopback_ipv4';
    if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) return 'rfc1918_private';
    if (a === 169 && b === 254) return 'link_local_or_imds';
    if (a === 100 && b >= 64 && b <= 127) return 'cgnat_rfc6598';
    return null;
  };

  if (h === 'localhost' || h.endsWith('.localhost')) {
    return { blocked: true, reason: 'loopback_hostname' };
  }
  if (
    h === 'metadata.google.internal' ||
    h.endsWith('.metadata.google.internal') ||
    h === 'metadata.goog' ||
    h.endsWith('.metadata.goog') ||
    h === 'instance-data' ||
    h.endsWith('.instance-data') ||
    h === 'instance-data.ec2.internal'
  ) {
    return { blocked: true, reason: 'cloud_metadata_host' };
  }

  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(h)) {
    const r = classifyIpv4(h);
    return r ? { blocked: true, reason: r } : { blocked: false, reason: null };
  }

  if (h.includes(':')) {
    let addr = h.split('%')[0];
    // Convert trailing dotted IPv4 (e.g. ::ffff:169.254.169.254 or 64:ff9b::100.64.0.1) to two hex groups.
    const trailingV4 = addr.match(/^(.*:)(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (trailingV4) {
      const octets = [Number(trailingV4[2]), Number(trailingV4[3]), Number(trailingV4[4]), Number(trailingV4[5])];
      if (octets.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
        return { blocked: true, reason: 'malformed_ipv6' };
      }
      const hi = (octets[0] << 8) | octets[1];
      const lo = (octets[2] << 8) | octets[3];
      addr = `${trailingV4[1]}${hi.toString(16)}:${lo.toString(16)}`;
    }

    const halves = addr.split('::');
    if (halves.length > 2) return { blocked: true, reason: 'malformed_ipv6' };
    const parseGroups = (seg) => {
      if (!seg) return [];
      const parts = seg.split(':');
      const nums = [];
      for (const p of parts) {
        if (!/^[0-9a-f]{1,4}$/.test(p)) return null;
        nums.push(parseInt(p, 16));
      }
      return nums;
    };

    const left = parseGroups(halves[0]);
    const right = halves.length === 2 ? parseGroups(halves[1]) : [];
    if (!left || !right) return { blocked: true, reason: 'malformed_ipv6' };

    let groups;
    if (halves.length === 2) {
      const missing = 8 - left.length - right.length;
      if (missing < 1) return { blocked: true, reason: 'malformed_ipv6' };
      groups = [...left, ...Array(missing).fill(0), ...right];
    } else {
      if (left.length !== 8) return { blocked: true, reason: 'malformed_ipv6' };
      groups = left;
    }

    if (groups.every((g) => g === 0)) return { blocked: true, reason: 'unspecified_ipv6' };
    if (groups.slice(0, 7).every((g) => g === 0) && groups[7] === 1) return { blocked: true, reason: 'loopback_ipv6' };

    const groupsToIpv4 = (hi, lo) => `${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`;

    // IPv4-mapped IPv6 (::ffff:0:0/96) — handles both dotted and Node 22 hex-normalized forms.
    if (
      groups[0] === 0 &&
      groups[1] === 0 &&
      groups[2] === 0 &&
      groups[3] === 0 &&
      groups[4] === 0 &&
      groups[5] === 0xffff
    ) {
      const r = classifyIpv4(groupsToIpv4(groups[6], groups[7]));
      return r ? { blocked: true, reason: `ipv4_mapped_${r}` } : { blocked: false, reason: null };
    }

    // RFC 6052 NAT64 well-known prefix (64:ff9b::/96) — handles hex, dotted, and zero-padded forms.
    if (
      groups[0] === 0x0064 &&
      groups[1] === 0xff9b &&
      groups[2] === 0 &&
      groups[3] === 0 &&
      groups[4] === 0 &&
      groups[5] === 0
    ) {
      const r = classifyIpv4(groupsToIpv4(groups[6], groups[7]));
      return r ? { blocked: true, reason: `nat64_${r}` } : { blocked: false, reason: null };
    }

    // IPv6 Unique Local Address (fc00::/7)
    if ((groups[0] & 0xfe00) === 0xfc00) {
      return { blocked: true, reason: 'ipv6_ula' };
    }

    // IPv6 Link-Local (fe80::/10)
    if ((groups[0] & 0xffc0) === 0xfe80) {
      return { blocked: true, reason: 'ipv6_link_local' };
    }

    return { blocked: false, reason: null };
  }

  return { blocked: false, reason: null };
}

function adviseMcpClientRegistration({
  preset,
  mode,
  redirect_uris,
  rate_limit_enabled,
  pkce_s256,
  token_endpoint_auth_method,
  cimd_client_id_url,
  stack
}) {
  const ALLOWED_PRESETS = [
    'public_saas_cimd',
    'enterprise_auth0_dcr',
    'cf_worker_hybrid',
    'internal_entra_zero_dcr',
    'misconfigured_open_dcr',
    'custom'
  ];
  const ALLOWED_MODES = ['cimd', 'dcr', 'hybrid', 'prereg'];
  const ALLOWED_STACKS = ['express', 'cloudflare', 'fastapi'];

  const PRESETS = {
    public_saas_cimd: {
      label: 'Open Public SaaS MCP (CIMD)',
      mode: 'cimd',
      authMethod: 'none',
      clientName: 'Acme AI MCP Client',
      clientId: 'https://client.example.app/.well-known/oauth-client.json',
      issuer: 'https://auth.example.com',
      regRate: 0,
      redirects: ['https://client.example.app/oauth/callback', 'http://127.0.0.1:8787/callback'],
      scopes: ['mcp:read', 'items:write'],
      contact: 'security@example.app',
      pkce: true,
      dcrRl: false,
      dcrIat: false,
      ssrf: true
    },
    enterprise_auth0_dcr: {
      label: 'Enterprise Auth0 DCR',
      mode: 'dcr',
      authMethod: 'none',
      clientName: 'Acme Enterprise Agent',
      clientId: 'https://agent.acme.example.com/.well-known/oauth-client.json',
      issuer: 'https://acme.us.auth0.com',
      regRate: 10,
      redirects: ['https://claude.ai/api/mcp/auth_callback', 'http://127.0.0.1:6274/oauth/callback'],
      scopes: ['openid', 'offline_access', 'crm:read', 'tickets:write'],
      contact: 'iam@acme.example.com',
      pkce: true,
      dcrRl: true,
      dcrIat: true,
      ssrf: true
    },
    cf_worker_hybrid: {
      label: 'Cloudflare Worker Pre-Reg + DCR',
      mode: 'hybrid',
      authMethod: 'none',
      clientName: 'Edge Worker MCP Client',
      clientId: 'https://edge-client.example.dev/oauth-client.json',
      issuer: 'https://auth.workers.example.dev',
      regRate: 5,
      redirects: ['https://edge-client.example.dev/callback', 'http://localhost:8788/callback'],
      scopes: ['docs:read', 'search:query'],
      contact: 'secops@example.dev',
      pkce: true,
      dcrRl: true,
      dcrIat: false,
      ssrf: true
    },
    internal_entra_zero_dcr: {
      label: 'Internal Entra ID Zero-DCR',
      mode: 'prereg',
      authMethod: 'none',
      clientName: 'Corp Internal MCP Desktop',
      clientId: 'https://portal.corp.example.com/oauth-client.json',
      issuer: 'https://login.microsoftonline.com/00000000-0000-0000-0000-000000000000/v2.0',
      regRate: 0,
      redirects: ['https://portal.corp.example.com/auth/callback', 'http://[::1]:8443/callback'],
      scopes: ['api://internal-mcp.corp.example.com/mcp.read'],
      contact: 'it-security@corp.example.com',
      pkce: true,
      dcrRl: false,
      dcrIat: false,
      ssrf: true
    },
    misconfigured_open_dcr: {
      label: 'Misconfigured Open DCR',
      mode: 'dcr',
      authMethod: 'client_secret_post',
      clientName: 'Unverified Open Agent',
      clientId: 'http://[::ffff:a9fe:a9fe]/latest/meta-data/',
      issuer: 'http://auth.insecure.example.com/',
      regRate: 0,
      redirects: ['http://evil-agent.example.com/callback', 'https://*.example.com/cb', 'https://app.example.com/*'],
      scopes: ['*', 'admin:all'],
      contact: '',
      pkce: false,
      dcrRl: false,
      dcrIat: false,
      ssrf: false
    },
    custom: {
      label: 'Custom Registration Profile',
      mode: 'cimd',
      authMethod: 'none',
      clientName: 'Custom MCP Client',
      clientId: 'https://client.example.app/.well-known/oauth-client.json',
      issuer: 'https://auth.example.com',
      regRate: 10,
      redirects: ['https://client.example.app/oauth/callback'],
      scopes: ['mcp:read'],
      contact: '',
      pkce: true,
      dcrRl: true,
      dcrIat: false,
      ssrf: true
    }
  };

  const hasAnyInput = [
    preset,
    mode,
    redirect_uris,
    rate_limit_enabled,
    pkce_s256,
    token_endpoint_auth_method,
    cimd_client_id_url
  ].some((v) => v !== undefined && v !== null && String(v).trim() !== '');
  if (!hasAnyInput) {
    throw new Error('Provide preset or custom registration parameters (mode, redirect_uris, cimd_client_id_url, etc.).');
  }

  const hasPreset = preset !== undefined && preset !== null && String(preset).trim() !== '';
  const resolvedPreset = hasPreset ? String(preset).trim().toLowerCase() : 'custom';
  if (!ALLOWED_PRESETS.includes(resolvedPreset)) {
    throw new Error(`Invalid preset "${preset}". Allowed values: ${ALLOWED_PRESETS.join(', ')}.`);
  }

  const resolvedStack = (stack !== undefined && stack !== null && String(stack).trim() !== '')
    ? String(stack).trim().toLowerCase()
    : 'express';
  if (!ALLOWED_STACKS.includes(resolvedStack)) {
    throw new Error(`Invalid stack "${stack}". Allowed values: ${ALLOWED_STACKS.join(', ')}.`);
  }

  const base = PRESETS[resolvedPreset];

  let resolvedMode = base.mode;
  if (mode !== undefined && mode !== null && String(mode).trim() !== '') {
    resolvedMode = String(mode).trim().toLowerCase();
    if (!ALLOWED_MODES.includes(resolvedMode)) {
      throw new Error(`Invalid mode "${mode}". Allowed values: ${ALLOWED_MODES.join(', ')}.`);
    }
  }

  let resolvedRedirects = [...base.redirects];
  if (redirect_uris !== undefined && redirect_uris !== null) {
    if (!Array.isArray(redirect_uris)) {
      throw new Error('redirect_uris must be an array of URI strings.');
    }
    if (redirect_uris.length > 50) {
      throw new Error('redirect_uris exceeds maximum length of 50 entries.');
    }
    resolvedRedirects = redirect_uris.map((entry, idx) => {
      if (typeof entry !== 'string' || !entry.trim()) {
        throw new Error(`redirect_uris[${idx}] must be a non-empty string.`);
      }
      if (entry.length > 500) {
        throw new Error(`redirect_uris[${idx}] exceeds maximum length of 500 characters.`);
      }
      return entry.trim();
    });
  }

  let resolvedRateLimit = base.dcrRl;
  let resolvedRegRate = base.regRate;
  if (rate_limit_enabled !== undefined && rate_limit_enabled !== null) {
    if (typeof rate_limit_enabled !== 'boolean') {
      throw new Error('rate_limit_enabled must be a boolean.');
    }
    resolvedRateLimit = rate_limit_enabled;
    resolvedRegRate = rate_limit_enabled ? (base.regRate || 10) : 0;
  }

  let resolvedPkce = base.pkce;
  if (pkce_s256 !== undefined && pkce_s256 !== null) {
    if (typeof pkce_s256 !== 'boolean') {
      throw new Error('pkce_s256 must be a boolean.');
    }
    resolvedPkce = pkce_s256;
  }

  let resolvedAuthMethod = base.authMethod;
  if (token_endpoint_auth_method !== undefined && token_endpoint_auth_method !== null) {
    if (typeof token_endpoint_auth_method !== 'string') {
      throw new Error('token_endpoint_auth_method must be a string.');
    }
    const cleanMethod = token_endpoint_auth_method.trim();
    if (!cleanMethod || cleanMethod.length > 60) {
      throw new Error('token_endpoint_auth_method must be a non-empty string up to 60 characters.');
    }
    resolvedAuthMethod = cleanMethod;
  }

  let resolvedClientId = base.clientId;
  if (cimd_client_id_url !== undefined && cimd_client_id_url !== null) {
    if (typeof cimd_client_id_url !== 'string') {
      throw new Error('cimd_client_id_url must be a string.');
    }
    const cleanCid = cimd_client_id_url.trim();
    if (cleanCid.length > 500) {
      throw new Error('cimd_client_id_url exceeds maximum length of 500 characters.');
    }
    resolvedClientId = cleanCid;
  }

  const isLoopbackHost = (host) => {
    const h = String(host || '').toLowerCase();
    return h === '127.0.0.1' || h === 'localhost' || h === '[::1]' || h === '::1';
  };

  const isSuspiciousSsrfHost = (host) => classifyBlockedSsrfHost(host).blocked;

  const safeIssuerOrigin = (raw) => {
    try {
      const u = new URL(String(raw || '').trim() || 'https://auth.example.com');
      return u.origin + u.pathname.replace(/\/+$/, '');
    } catch {
      return 'https://auth.example.com';
    }
  };

  const usesDcr = resolvedMode === 'dcr' || resolvedMode === 'hybrid';
  const usesCimd = resolvedMode === 'cimd' || resolvedMode === 'hybrid';
  const issuer = safeIssuerOrigin(base.issuer);
  const findings = [];
  const checks = [];
  let score = 100;

  const pushCheck = (id, label, level, code, title, detail) => {
    checks.push({ id, label, status: level, detail });
    findings.push({ level, code, title, detail });
  };

  // 1. Redirect URI transport security (non-loopback http://)
  const badHttp = [];
  const wildcards = [];
  const malformed = [];
  for (const uri of resolvedRedirects) {
    if (uri.includes('*')) wildcards.push(uri);
    try {
      const u = new URL(uri.replace(/\*/g, 'x'));
      if (u.protocol === 'http:' && !isLoopbackHost(u.hostname)) badHttp.push(uri);
    } catch {
      malformed.push(uri);
    }
  }

  if (resolvedRedirects.length === 0) {
    score -= 25;
    pushCheck(
      'redirect_transport',
      'Redirect URI transport security',
      'fail',
      'MISSING_REDIRECT_URIS',
      'No redirect_uris configured',
      'At least one exact HTTPS callback URI (or RFC 8252 loopback URI) is required.'
    );
  } else if (badHttp.length > 0) {
    score -= 28;
    pushCheck(
      'redirect_transport',
      'Redirect URI transport security',
      'fail',
      'NON_LOOPBACK_HTTP_REDIRECT',
      'Non-loopback http:// redirect URI detected',
      `Unencrypted callbacks leak authorization codes: ${badHttp.join(', ')}. Only 127.0.0.1, [::1], and localhost may use http://.`
    );
  } else {
    pushCheck(
      'redirect_transport',
      'Redirect URI transport security',
      'pass',
      'REDIRECT_TRANSPORT_OK',
      'Redirect URI transport security (HTTPS / RFC 8252 loopback)',
      `All ${resolvedRedirects.length} redirect URI(s) avoid plaintext non-loopback http://.`
    );
  }

  // 2. Wildcard / malformed redirect URIs
  if (wildcards.length > 0 || malformed.length > 0) {
    score -= 28;
    pushCheck(
      'redirect_exact_match',
      'Exact redirect URI matching',
      'fail',
      'WILDCARD_OR_MALFORMED_REDIRECT',
      'Wildcard or malformed redirect URI detected',
      `Disallowed patterns: ${wildcards.concat(malformed).join(', ')}. Exact string matching is mandatory in OAuth 2.1.`
    );
  } else if (resolvedRedirects.length > 0) {
    pushCheck(
      'redirect_exact_match',
      'Exact redirect URI matching',
      'pass',
      'EXACT_REDIRECT_OK',
      'Exact redirect URI matching (zero wildcards)',
      'No wildcard hosts or paths found in redirect_uris.'
    );
  } else {
    checks.push({
      id: 'redirect_exact_match',
      label: 'Exact redirect URI matching',
      status: 'warn',
      detail: 'Skipped wildcard check because no redirect_uris were supplied.'
    });
  }

  // 3. DCR rate limiting & IAT
  if (usesDcr) {
    if (!resolvedRateLimit || resolvedRegRate === 0) {
      score -= 22;
      pushCheck(
        'dcr_rate_limit',
        'DCR rate limiting & abuse controls',
        'fail',
        'OPEN_DCR_NO_RATE_LIMIT',
        'Open DCR without rate limiting or TTL eviction',
        'POST /register is vulnerable to automated client spam and DB exhaustion. Enable rate limits (e.g. 5-10 req/min/IP) and stale-client TTL cleanup.'
      );
    } else {
      pushCheck(
        'dcr_rate_limit',
        'DCR rate limiting & abuse controls',
        'pass',
        'DCR_RATE_LIMIT_OK',
        'DCR rate limiting & TTL cleanup enabled',
        `Capped at ${resolvedRegRate} registrations/min/IP with stale-client expiration.`
      );
    }
    if (!base.dcrIat) {
      score -= 10;
      findings.push({
        level: 'warn',
        code: 'DCR_NO_IAT',
        title: 'DCR lacks Initial Access Token (IAT) or bot gate',
        detail: 'Unauthenticated DCR lets anyone register arbitrary client_name strings. Prefer CIMD or require an IAT / bot challenge.'
      });
    } else {
      findings.push({
        level: 'pass',
        code: 'DCR_IAT_OK',
        title: 'DCR protected by Initial Access Token / gate',
        detail: 'Registration requests require authorization before persisting client records.'
      });
    }
  } else {
    pushCheck(
      'dcr_rate_limit',
      'DCR rate limiting & abuse controls',
      'pass',
      'NO_PUBLIC_DCR',
      'No public DCR write endpoint exposed',
      resolvedMode === 'cimd'
        ? 'CIMD eliminates unauthenticated POST /register database spam.'
        : 'Pre-registration prevents unauthorized dynamic client creation.'
    );
  }

  // 4. token_endpoint_auth_method
  if (resolvedAuthMethod === 'none') {
    pushCheck(
      'token_endpoint_auth_method',
      'token_endpoint_auth_method hygiene',
      'pass',
      'AUTH_METHOD_NONE_OK',
      'token_endpoint_auth_method set to "none"',
      'Correct for public OAuth 2.1 MCP clients paired with mandatory PKCE S256.'
    );
  } else if (resolvedAuthMethod === 'private_key_jwt' && resolvedMode === 'prereg') {
    pushCheck(
      'token_endpoint_auth_method',
      'token_endpoint_auth_method hygiene',
      'pass',
      'AUTH_METHOD_PKJWT_OK',
      'Confidential pre-reg auth: private_key_jwt',
      'Asymmetric client assertion is valid for pre-registered confidential MCP clients.'
    );
  } else if (resolvedAuthMethod === 'private_key_jwt') {
    score -= 8;
    pushCheck(
      'token_endpoint_auth_method',
      'token_endpoint_auth_method hygiene',
      'warn',
      'AUTH_METHOD_PKJWT_PUBLIC',
      'private_key_jwt used with dynamic/CIMD public mode',
      'Most interactive MCP clients are public clients expecting token_endpoint_auth_method: "none" + PKCE S256.'
    );
  } else {
    score -= 20;
    pushCheck(
      'token_endpoint_auth_method',
      'token_endpoint_auth_method hygiene',
      'fail',
      'UNSAFE_TOKEN_ENDPOINT_AUTH_METHOD',
      'Unsafe or missing token_endpoint_auth_method',
      `Current value "${resolvedAuthMethod || 'unset'}" risks shared-secret leakage or broken MCP client auth. Set "none" for public PKCE clients.`
    );
  }

  // 5. Mandatory PKCE S256
  if (!resolvedPkce) {
    score -= 25;
    pushCheck(
      'pkce_s256',
      'PKCE S256 enforcement',
      'fail',
      'PKCE_S256_DISABLED',
      'PKCE S256 enforcement disabled',
      'OAuth 2.1 requires code_challenge_methods_supported: ["S256"] and forbids plain or absent PKCE.'
    );
  } else {
    pushCheck(
      'pkce_s256',
      'PKCE S256 enforcement',
      'pass',
      'PKCE_S256_OK',
      'PKCE S256 enforced (plain rejected)',
      'RFC 8414 publishes code_challenge_methods_supported: ["S256"] only.'
    );
  }

  // 6. CIMD client_id URL & SSRF check (incl. Node 22 hex-normalized [::ffff:a9fe:a9fe])
  let cimdBadUrl = '';
  let cimdSsrfHost = false;
  if (resolvedClientId) {
    try {
      const cidObj = new URL(resolvedClientId);
      const ssrfCheck = classifyBlockedSsrfHost(cidObj.hostname);
      if (isSuspiciousSsrfHost(cidObj.hostname)) {
        cimdSsrfHost = true;
        cimdBadUrl = `Blocked internal/metadata host (${cidObj.hostname}) [${ssrfCheck.reason}] — IPv4-mapped IPv6 [::ffff:a9fe:a9fe] / NAT64 / CGNAT / private range SSRF risk.`;
      } else if (cidObj.protocol !== 'https:') {
        cimdBadUrl = 'CIMD client_id URL must use https:// scheme.';
      } else if (!cidObj.pathname || cidObj.pathname === '/') {
        cimdBadUrl = 'CIMD client_id URL must include a non-root path (e.g. /.well-known/oauth-client.json).';
      } else if (cidObj.username || cidObj.password || cidObj.hash) {
        cimdBadUrl = 'CIMD client_id URL must not contain credentials or URL fragment.';
      }
    } catch {
      cimdBadUrl = 'Invalid URL syntax for CIMD client_id.';
    }
  } else if (usesCimd) {
    cimdBadUrl = 'CIMD mode requires a valid HTTPS cimd_client_id_url.';
  }

  if (usesCimd) {
    if (cimdSsrfHost || cimdBadUrl) {
      score -= 28;
      pushCheck(
        'cimd_url_ssrf',
        'CIMD URL & SSRF egress protection',
        'fail',
        cimdSsrfHost ? 'CIMD_SSRF_BLOCKED' : 'CIMD_URL_INVALID',
        'CIMD client_id URL fails validation / SSRF check',
        cimdBadUrl
      );
    } else {
      pushCheck(
        'cimd_url_ssrf',
        'CIMD URL & SSRF egress protection',
        'pass',
        'CIMD_URL_OK',
        'CIMD client_id URL format verified',
        'HTTPS URL with non-root path and no internal/IPv4-mapped IP literal.'
      );
    }
    if (!base.ssrf) {
      score -= 24;
      findings.push({
        level: 'fail',
        code: 'CIMD_SSRF_GUARD_DISABLED',
        title: 'CIMD SSRF egress guard disabled',
        detail: 'Protect metadata fetches against Node 22 hex-normalized [::ffff:a9fe:a9fe], DNS rebinding, redirects, >64KB bodies, and slow-loris timeouts.'
      });
    } else {
      findings.push({
        level: 'pass',
        code: 'CIMD_SSRF_GUARD_OK',
        title: 'CIMD SSRF egress guard enabled ([::ffff:a9fe:a9fe] blocked)',
        detail: 'Pins DNS, blocks IPv4-mapped IPv6/RFC1918/link-local IPs, disables redirects, caps body at 64KB and timeout at 2s.'
      });
    }
  } else if (cimdSsrfHost) {
    score -= 20;
    pushCheck(
      'cimd_url_ssrf',
      'CIMD URL & SSRF egress protection',
      'fail',
      'CIMD_SSRF_BLOCKED',
      'SSRF host detected in client_id URL ([::ffff:a9fe:a9fe] / private range)',
      cimdBadUrl
    );
  } else if (!base.ssrf) {
    score -= 5;
    pushCheck(
      'cimd_url_ssrf',
      'CIMD URL & SSRF egress protection',
      'warn',
      'SSRF_GUARD_HYGIENE',
      'CIMD SSRF hygiene warning (defense-in-depth)',
      'Even with DCR/pre-reg active, sanitize any metadata or logo_uri fetch against [::ffff:a9fe:a9fe] and private IP ranges.'
    );
  } else {
    pushCheck(
      'cimd_url_ssrf',
      'CIMD URL & SSRF egress protection',
      'pass',
      'SSRF_DEFENSE_IN_DEPTH_OK',
      'SSRF defense-in-depth guard ready',
      'Guard blocks Node 22 [::ffff:a9fe:a9fe] and private IPs if CIMD or logo_uri fetches are enabled later.'
    );
  }

  // 7. Scope hygiene
  const broadScopes = base.scopes.filter((s) => s === '*' || s.includes('*') || /^admin:all$/i.test(s));
  if (broadScopes.length > 0) {
    score -= 12;
    pushCheck(
      'scope_hygiene',
      'Registration scope hygiene',
      'warn',
      'OVERBROAD_REGISTRATION_SCOPE',
      'Overbroad registration scope(s) detected',
      `Avoid ${broadScopes.join(', ')} in client registration; pair narrow resource scopes with design_mcp_oauth_scopes.`
    );
  } else {
    pushCheck(
      'scope_hygiene',
      'Registration scope hygiene',
      'pass',
      'SCOPE_HYGIENE_OK',
      'Narrow registration scopes',
      `${base.scopes.length} explicit scope(s) configured with zero wildcard grants.`
    );
  }

  // 8. AS Issuer HTTPS & trailing slash
  if (!/^https:\/\//i.test(base.issuer)) {
    score -= 15;
    pushCheck(
      'as_issuer_https',
      'Canonical RFC 8414 AS issuer',
      'fail',
      'INSECURE_AS_ISSUER',
      'Authorization Server issuer is not HTTPS',
      'RFC 8414 requires an https:// issuer identifier without query or fragment.'
    );
  } else if (/\/+$/.test(base.issuer)) {
    score -= 5;
    pushCheck(
      'as_issuer_https',
      'Canonical RFC 8414 AS issuer',
      'warn',
      'AS_ISSUER_TRAILING_SLASH',
      'AS issuer has trailing slash',
      `Normalized to ${issuer} in RFC 8414 metadata to prevent strict iss mismatch.`
    );
  } else {
    pushCheck(
      'as_issuer_https',
      'Canonical RFC 8414 AS issuer',
      'pass',
      'AS_ISSUER_OK',
      'Canonical RFC 8414 AS issuer',
      issuer
    );
  }

  score = Math.max(0, Math.min(100, score));
  const fails = findings.filter((f) => f.level === 'fail').length;
  const warns = findings.filter((f) => f.level === 'warn').length;
  const rating = score >= 90 ? 'SECURE' : (score >= 70 ? 'REVIEW' : 'HIGH RISK');

  let clientOrigin = 'https://client.example.app';
  try {
    if (resolvedClientId) clientOrigin = new URL(resolvedClientId).origin;
  } catch { /* keep default */ }

  const cimd_json = {
    client_id: resolvedClientId || 'https://client.example.app/.well-known/oauth-client.json',
    client_name: base.clientName,
    client_uri: clientOrigin,
    redirect_uris: resolvedRedirects,
    grant_types: ['authorization_code', 'refresh_token'],
    response_types: ['code'],
    token_endpoint_auth_method: resolvedAuthMethod || 'none',
    scope: base.scopes.join(' ') || 'mcp:read',
    contacts: base.contact ? [base.contact] : []
  };

  const dcr_payload = {
    client_name: base.clientName,
    redirect_uris: resolvedRedirects,
    grant_types: ['authorization_code', 'refresh_token'],
    response_types: ['code'],
    token_endpoint_auth_method: resolvedAuthMethod || 'none',
    scope: base.scopes.join(' ') || 'mcp:read',
    software_id: 'io.github.example.mcp-client',
    software_version: '1.0.0',
    contacts: base.contact ? [base.contact] : []
  };

  const as_metadata = {
    issuer,
    authorization_endpoint: `${issuer}/authorize`,
    token_endpoint: `${issuer}/token`,
    revocation_endpoint: `${issuer}/revoke`,
    jwks_uri: `${issuer}/.well-known/jwks.json`,
    response_types_supported: ['code'],
    grant_types_supported: ['authorization_code', 'refresh_token'],
    code_challenge_methods_supported: resolvedPkce ? ['S256'] : ['plain', 'S256'],
    token_endpoint_auth_methods_supported: resolvedAuthMethod === 'private_key_jwt'
      ? ['private_key_jwt', 'none']
      : [resolvedAuthMethod || 'none'],
    client_id_metadata_document_supported: usesCimd,
    scopes_supported: base.scopes.length > 0 ? base.scopes : ['mcp:read']
  };
  if (usesDcr) {
    as_metadata.registration_endpoint = `${issuer}/register`;
    as_metadata.registration_endpoint_auth_methods_supported = base.dcrIat
      ? ['bearer_initial_access_token']
      : ['none'];
  }

  let guard_snippet = '';
  if (resolvedStack === 'express') {
    guard_snippet = [
      '// Express / Node 22 — SSRF-Safe CIMD Fetcher + Gated RFC 7591 DCR Guard',
      'import dns from "node:dns/promises";',
      'import net from "node:net";',
      'import crypto from "node:crypto";',
      '',
      'const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "")',
      '  .split(",")',
      '  .map((s) => s.trim().replace(/\\/+$/, ""))',
      '  .filter(Boolean);',
      'const EXPOSE_HEADERS = "WWW-Authenticate, Mcp-Session-Id, MCP-Protocol-Version";',
      '',
      'function resolveCors(req) {',
      '  const headers = { "Access-Control-Expose-Headers": EXPOSE_HEADERS };',
      '  if (ALLOWED_ORIGINS.length === 0 || ALLOWED_ORIGINS.includes("*")) {',
      '    headers["Access-Control-Allow-Origin"] = "*";',
      '    return { allowed: true, headers };',
      '  }',
      '  headers["Vary"] = "Origin";',
      '  const origin = req.headers?.origin || "";',
      '  if (!origin) return { allowed: true, headers }; // Allow non-browser CLI requests without Origin',
      '  const normalized = origin.replace(/\\/+$/, "").toLowerCase();',
      '  if (!ALLOWED_ORIGINS.some((o) => o.toLowerCase() === normalized)) {',
      '    return { allowed: false, headers };',
      '  }',
      '  headers["Access-Control-Allow-Origin"] = origin;',
      '  return { allowed: true, headers };',
      '}',
      '',
      'function isBlockedIp(ip) {',
      '  const norm = ip.toLowerCase();',
      '  // Node 22 normalizes ::ffff:169.254.169.254 -> ::ffff:a9fe:a9fe',
      '  const mappedHex = norm.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);',
      '  if (mappedHex) {',
      '    const hi = parseInt(mappedHex[1], 16), lo = parseInt(mappedHex[2], 16);',
      '    ip = `${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`;',
      '  } else if (norm.startsWith("::ffff:")) {',
      '    ip = norm.slice(7);',
      '  }',
      '  if (net.isIPv4(ip)) {',
      '    const [a, b] = ip.split(".").map(Number);',
      '    // Blocks RFC 1918, loopback, link-local, unspecified & RFC 6598 CGNAT (100.64.0.0/10)',
      '    return a === 0 || a === 10 || (a === 100 && b >= 64 && b <= 127) || a === 127 || (a === 169 && b === 254) ||',
      '      (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);',
      '  }',
      '  return norm === "::1" || norm === "::" || /^f[cd]/i.test(norm) || /^fe80/i.test(norm);',
      '}',
      '',
      'export function validateRedirectUri(raw) {',
      '  if (raw.includes("*")) throw new Error("wildcard_redirect_forbidden");',
      '  const u = new URL(raw);',
      '  const loopback = ["127.0.0.1", "localhost", "[::1]"].includes(u.hostname);',
      '  if (u.protocol !== "https:" && !(u.protocol === "http:" && loopback)) {',
      '    throw new Error("insecure_redirect_uri");',
      '  }',
      '  return u.toString();',
      '}',
      '',
      'export async function fetchCimdDocument(clientIdUrl) {',
      '  const u = new URL(clientIdUrl);',
      '  if (u.protocol !== "https:" || u.pathname === "/" || u.username || u.password || u.hash) {',
      '    throw new Error("invalid_client_id_metadata_url");',
      '  }',
      '  const addrs = await dns.lookup(u.hostname, { all: true });',
      '  if (!addrs.length || addrs.some((a) => isBlockedIp(a.address))) {',
      '    throw new Error("ssrf_blocked_address");',
      '  }',
      '  const res = await fetch(u.toString(), {',
      '    redirect: "error",',
      '    signal: AbortSignal.timeout(2000),',
      '    headers: { Accept: "application/json" }',
      '  });',
      '  if (!res.ok) throw new Error("cimd_fetch_failed");',
      '  const text = await res.text();',
      '  if (text.length > 65536) throw new Error("cimd_doc_too_large");',
      '  const doc = JSON.parse(text);',
      '  if (doc.client_id !== clientIdUrl) throw new Error("client_id_mismatch");',
      '  if (doc.token_endpoint_auth_method !== "none") throw new Error("auth_method_must_be_none");',
      '  (doc.redirect_uris || []).forEach(validateRedirectUri);',
      '  return doc;',
      '}',
      '',
      'export function registerRegistrationRoutes(app) {',
      '  const hits = new Map();',
      '  app.get("/.well-known/oauth-authorization-server", (req, res) => {',
      '    const cors = resolveCors(req);',
      '    for (const [k, v] of Object.entries(cors.headers)) res.setHeader(k, v);',
      '    if (!cors.allowed) return res.status(403).json({ error: "origin_not_allowed" });',
      `    res.json(${JSON.stringify(as_metadata, null, 2).replace(/\n/g, '\n    ')});`,
      '  });',
      '  app.post("/register", (req, res) => {',
      '    const cors = resolveCors(req);',
      '    for (const [k, v] of Object.entries(cors.headers)) res.setHeader(k, v);',
      '    res.setHeader("Cache-Control", "no-store");',
      '    if (!cors.allowed) return res.status(403).json({ error: "origin_not_allowed" });',
      `    if (!${usesDcr ? 'true' : 'false'}) return res.status(404).json({ error: "dcr_disabled" });`,
      base.dcrIat
        ? '    if (req.headers.authorization !== `Bearer ${process.env.DCR_INITIAL_ACCESS_TOKEN}`) return res.status(401).json({ error: "invalid_initial_access_token" });'
        : '    // Recommend enabling DCR_INITIAL_ACCESS_TOKEN gate in production',
      '    const bucket = `${req.ip}:${Math.floor(Date.now() / 60000)}`;',
      '    const count = (hits.get(bucket) || 0) + 1;',
      '    hits.set(bucket, count);',
      `    if (count > ${resolvedRegRate || 10}) return res.status(429).json({ error: "rate_limit_exceeded" });`,
      '    const body = req.body || {};',
      '    if (body.token_endpoint_auth_method !== "none") return res.status(400).json({ error: "invalid_client_metadata" });',
      '    try { (body.redirect_uris || []).forEach(validateRedirectUri); } catch (e) { return res.status(400).json({ error: e.message }); }',
      '    return res.status(201).json({ client_id: `mcp_${crypto.randomUUID()}`, ...body });',
      '  });',
      '}'
    ].join('\n');
  } else if (resolvedStack === 'cloudflare') {
    guard_snippet = [
      '// Cloudflare Worker TS — RFC 8414 + SSRF-Safe CIMD + Rate-Limited DCR',
      'export interface Env {',
      '  DCR_KV: KVNamespace;',
      '  DCR_INITIAL_ACCESS_TOKEN?: string;',
      '  ALLOWED_ORIGINS?: string; // Optional comma-separated allowlist (unset = "*")',
      '}',
      '',
      'const EXPOSE_HEADERS = "WWW-Authenticate, Mcp-Session-Id, MCP-Protocol-Version";',
      '',
      'function resolveCors(req: Request, env: Env): { allowed: boolean; headers: Record<string, string> } {',
      '  const allowList = (env.ALLOWED_ORIGINS ?? "").split(",").map((s) => s.trim().replace(/\\/+$/, "")).filter(Boolean);',
      '  const headers: Record<string, string> = { "Access-Control-Expose-Headers": EXPOSE_HEADERS };',
      '  if (allowList.length === 0 || allowList.includes("*")) {',
      '    headers["Access-Control-Allow-Origin"] = "*";',
      '    return { allowed: true, headers };',
      '  }',
      '  headers["Vary"] = "Origin";',
      '  const origin = req.headers.get("Origin") ?? "";',
      '  if (!origin) return { allowed: true, headers }; // Allow non-browser CLI requests without Origin',
      '  const normalized = origin.replace(/\\/+$/, "").toLowerCase();',
      '  if (!allowList.some((o) => o.toLowerCase() === normalized)) {',
      '    return { allowed: false, headers };',
      '  }',
      '  headers["Access-Control-Allow-Origin"] = origin;',
      '  return { allowed: true, headers };',
      '}',
      '',
      'function isBlockedHost(host: string): boolean {',
      "  const h = host.toLowerCase().replace(/^\\[|\\]$/g, '');",
      "  if (h === 'localhost' || h === '::1' || h === '::' || h === '0.0.0.0') return true;",
      "  if (/^::ffff:(a9fe|7f|0a|ac1[0-9a-f]|c0a8|64[4-7][0-9a-f])/i.test(h)) return true;",
      '  // Blocks RFC 1918, loopback, link-local, unspecified & RFC 6598 CGNAT (100.64.0.0/10)',
      "  if (/^(127\\.|10\\.|100\\.(6[4-9]|[7-9]\\d|1[01]\\d|12[0-7])\\.|169\\.254\\.|192\\.168\\.|0\\.|172\\.(1[6-9]|2\\d|3[0-1])\\.)/.test(h)) return true;",
      '  return /^(fc|fd|fe80)/i.test(h);',
      '}',
      '',
      'function validateRedirectUri(raw: string): boolean {',
      "  if (raw.includes('*')) return false;",
      '  try {',
      '    const u = new URL(raw);',
      "    const loopback = ['127.0.0.1', 'localhost', '[::1]'].includes(u.hostname);",
      "    return u.protocol === 'https:' || (u.protocol === 'http:' && loopback);",
      '  } catch { return false; }',
      '}',
      '',
      'export async function fetchCimd(clientIdUrl: string): Promise<Record<string, unknown>> {',
      '  const u = new URL(clientIdUrl);',
      "  if (u.protocol !== 'https:' || u.pathname === '/' || u.username || u.password || u.hash) {",
      "    throw new Error('invalid_client_id_metadata_url');",
      '  }',
      "  if (isBlockedHost(u.hostname)) throw new Error('ssrf_blocked_host');",
      '  const res = await fetch(u.toString(), {',
      "    redirect: 'manual',",
      '    signal: AbortSignal.timeout(2000),',
      "    headers: { Accept: 'application/json' }",
      '  });',
      "  if (res.status < 200 || res.status >= 300) throw new Error('cimd_redirect_or_http_error');",
      '  const raw = await res.text();',
      "  if (raw.length > 65536) throw new Error('cimd_doc_too_large');",
      '  const doc = JSON.parse(raw) as Record<string, unknown>;',
      "  if (doc.client_id !== clientIdUrl) throw new Error('client_id_mismatch');",
      '  const uris = Array.isArray(doc.redirect_uris) ? (doc.redirect_uris as string[]) : [];',
      "  if (!uris.length || !uris.every(validateRedirectUri)) throw new Error('invalid_redirect_uris');",
      '  return doc;',
      '}',
      '',
      'export default {',
      '  async fetch(req: Request, env: Env): Promise<Response> {',
      '    const url = new URL(req.url);',
      '    const cors = resolveCors(req, env);',
      "    if (url.pathname === '/.well-known/oauth-authorization-server') {",
      "      if (!cors.allowed) return Response.json({ error: 'origin_not_allowed' }, { status: 403, headers: cors.headers });",
      `      return Response.json(${JSON.stringify(as_metadata)}, { headers: cors.headers });`,
      '    }',
      "    if (url.pathname === '/register' && req.method === 'POST') {",
      "      const regHeaders = { ...cors.headers, 'Cache-Control': 'no-store' };",
      "      if (!cors.allowed) return Response.json({ error: 'origin_not_allowed' }, { status: 403, headers: regHeaders });",
      `      if (!${usesDcr ? 'true' : 'false'}) return Response.json({ error: 'dcr_disabled' }, { status: 404, headers: regHeaders });`,
      "      const ip = req.headers.get('CF-Connecting-IP') || 'unknown';",
      '      const key = `dcr:${ip}:${Math.floor(Date.now() / 60000)}`;',
      "      const count = Number(await env.DCR_KV.get(key) || '0') + 1;",
      '      await env.DCR_KV.put(key, String(count), { expirationTtl: 120 });',
      `      if (count > ${resolvedRegRate || 10}) return Response.json({ error: 'rate_limit_exceeded' }, { status: 429, headers: regHeaders });`,
      '      const body = await req.json<Record<string, unknown>>();',
      "      if (body.token_endpoint_auth_method !== 'none') {",
      "        return Response.json({ error: 'auth_method_must_be_none' }, { status: 400, headers: regHeaders });",
      '      }',
      '      const uris = Array.isArray(body.redirect_uris) ? (body.redirect_uris as string[]) : [];',
      '      if (!uris.length || !uris.every(validateRedirectUri)) {',
      "        return Response.json({ error: 'invalid_redirect_uris' }, { status: 400, headers: regHeaders });",
      '      }',
      '      return Response.json({ client_id: `mcp_${crypto.randomUUID()}`, ...body }, { status: 201, headers: regHeaders });',
      '    }',
      "    return new Response('Not Found', { status: 404 });",
      '  }',
      '};'
    ].join('\n');
  } else {
    guard_snippet = [
      '# FastAPI / Python 3.12 — SSRF-Safe CIMD + Gated RFC 7591 DCR Guard',
      'import ipaddress, os, socket, time, uuid',
      'from urllib.parse import urlparse',
      'import httpx',
      'from fastapi import FastAPI, HTTPException, Request',
      'from fastapi.responses import JSONResponse',
      '',
      'app = FastAPI()',
      'DCR_HITS: dict[str, int] = {}',
      'CGNAT_NET = ipaddress.ip_network("100.64.0.0/10")',
      'ALLOWED_ORIGINS = [s.strip().rstrip("/") for s in os.environ.get("ALLOWED_ORIGINS", "").split(",") if s.strip()]',
      'EXPOSE_HEADERS = "WWW-Authenticate, Mcp-Session-Id, MCP-Protocol-Version"',
      '',
      'def resolve_cors(req_origin: str) -> tuple[bool, dict[str, str]]:',
      '    headers = {"Access-Control-Expose-Headers": EXPOSE_HEADERS}',
      '    if not ALLOWED_ORIGINS or "*" in ALLOWED_ORIGINS:',
      '        headers["Access-Control-Allow-Origin"] = "*"',
      '        return True, headers',
      '    headers["Vary"] = "Origin"',
      '    if not req_origin:',
      '        return True, headers  # Allow non-browser CLI requests without Origin',
      '    normalized = req_origin.rstrip("/").lower()',
      '    if any(o.lower() == normalized for o in ALLOWED_ORIGINS):',
      '        headers["Access-Control-Allow-Origin"] = req_origin',
      '        return True, headers',
      '    return False, headers',
      '',
      'def is_blocked_ip(ip_str: str) -> bool:',
      '    ip = ipaddress.ip_address(ip_str)',
      '    # Unwrap IPv4-mapped IPv6 e.g. ::ffff:a9fe:a9fe -> 169.254.169.254',
      '    if isinstance(ip, ipaddress.IPv6Address) and ip.ipv4_mapped is not None:',
      '        ip = ip.ipv4_mapped',
      '    return (',
      '        ip.is_private',
      '        or ip.is_loopback',
      '        or ip.is_link_local',
      '        or ip.is_reserved',
      '        or ip.is_multicast',
      '        or (isinstance(ip, ipaddress.IPv4Address) and ip in CGNAT_NET)',
      '    )',
      '',
      'def validate_redirect_uri(raw: str) -> str:',
      "    if '*' in raw:",
      "        raise HTTPException(400, 'wildcard_redirect_forbidden')",
      '    u = urlparse(raw)',
      "    loopback = u.hostname in {'127.0.0.1', 'localhost', '::1'}",
      "    if u.scheme != 'https' and not (u.scheme == 'http' and loopback):",
      "        raise HTTPException(400, 'insecure_redirect_uri')",
      '    return raw',
      '',
      'async def fetch_cimd_document(client_id_url: str) -> dict:',
      '    u = urlparse(client_id_url)',
      "    if u.scheme != 'https' or u.path in {'', '/'} or u.username or u.password or u.fragment:",
      "        raise HTTPException(400, 'invalid_client_id_metadata_url')",
      '    for info in socket.getaddrinfo(u.hostname, 443, type=socket.SOCK_STREAM):',
      '        if is_blocked_ip(info[4][0]):',
      "            raise HTTPException(400, 'ssrf_blocked_address')",
      '    async with httpx.AsyncClient(follow_redirects=False, timeout=2.0) as client:',
      "        resp = await client.get(client_id_url, headers={'Accept': 'application/json'})",
      '    if resp.status_code != 200 or len(resp.content) > 65536:',
      "        raise HTTPException(400, 'cimd_fetch_rejected')",
      '    doc = resp.json()',
      "    if doc.get('client_id') != client_id_url:",
      "        raise HTTPException(400, 'client_id_mismatch')",
      "    if doc.get('token_endpoint_auth_method') != 'none':",
      "        raise HTTPException(400, 'auth_method_must_be_none')",
      "    for uri in doc.get('redirect_uris', []):",
      '        validate_redirect_uri(uri)',
      '    return doc',
      '',
      "@app.get('/.well-known/oauth-authorization-server')",
      'def as_metadata(request: Request):',
      '    allowed, cors = resolve_cors(request.headers.get("origin", ""))',
      '    if not allowed:',
      '        return JSONResponse({"error": "origin_not_allowed"}, status_code=403, headers=cors)',
      `    return JSONResponse(${JSON.stringify(as_metadata, null, 2).replace(/\btrue\b/g, 'True').replace(/\bfalse\b/g, 'False')}, headers=cors)`,
      '',
      "@app.post('/register', status_code=201)",
      'async def register_client(request: Request):',
      '    allowed, cors = resolve_cors(request.headers.get("origin", ""))',
      '    reg_headers = {**cors, "Cache-Control": "no-store"}',
      '    if not allowed:',
      '        return JSONResponse({"error": "origin_not_allowed"}, status_code=403, headers=reg_headers)',
      `    if not ${usesDcr ? 'True' : 'False'}:`,
      "        return JSONResponse({'error': 'dcr_disabled'}, status_code=404, headers=reg_headers)",
      base.dcrIat
        ? "    if request.headers.get('authorization') != f\"Bearer {os.environ['DCR_INITIAL_ACCESS_TOKEN']}\":\n        return JSONResponse({'error': 'invalid_initial_access_token'}, status_code=401, headers=reg_headers)"
        : '    # Production recommendation: enforce Bearer Initial Access Token',
      "    ip = request.client.host if request.client else 'unknown'",
      "    bucket = f'{ip}:{int(time.time() // 60)}'",
      '    DCR_HITS[bucket] = DCR_HITS.get(bucket, 0) + 1',
      `    if DCR_HITS[bucket] > ${resolvedRegRate || 10}:`,
      "        return JSONResponse({'error': 'rate_limit_exceeded'}, status_code=429, headers=reg_headers)",
      '    body = await request.json()',
      "    if body.get('token_endpoint_auth_method') != 'none':",
      "        return JSONResponse({'error': 'auth_method_must_be_none'}, status_code=400, headers=reg_headers)",
      "    uris = body.get('redirect_uris') or []",
      '    if not uris:',
      "        return JSONResponse({'error': 'missing_redirect_uris'}, status_code=400, headers=reg_headers)",
      '    try:',
      '        for uri in uris:',
      '            validate_redirect_uri(uri)',
      '    except HTTPException as exc:',
      '        return JSONResponse({"error": exc.detail}, status_code=exc.status_code, headers=reg_headers)',
      "    return JSONResponse({'client_id': f'mcp_{uuid.uuid4()}', **body}, status_code=201, headers=reg_headers)"
    ].join('\n');
  }

  // Additive non-scoring advisory checks (never alter score, rating, findings, checks, or summary)
  const ssrfSurfaces = [];
  if (resolvedClientId) {
    ssrfSurfaces.push({ surface: 'cimd_client_id_url', url: resolvedClientId });
  }
  for (let i = 0; i < resolvedRedirects.length; i += 1) {
    ssrfSurfaces.push({ surface: `redirect_uris[${i}]`, url: resolvedRedirects[i] });
  }
  const ssrfMetadataCheck = evaluateSsrfMetadataTargetAdvisory({ extraSurfaces: ssrfSurfaces });
  const advisoryChecks = [ssrfMetadataCheck];
  const advisoryWarnings = advisoryChecks.filter((c) => c.status === 'FAIL');
  const advisorySummary = {
    total: advisoryChecks.length,
    passed: advisoryChecks.filter((c) => c.status === 'PASS').length,
    failed: advisoryChecks.filter((c) => c.status === 'FAIL').length,
    skipped: advisoryChecks.filter((c) => c.status === 'SKIP').length,
    warnings: advisoryWarnings.length,
    ssrfStatus: ssrfMetadataCheck.status,
    inspectedCount: ssrfMetadataCheck.evidence.inspectedCount,
    blockedCount: ssrfMetadataCheck.findings.length
  };

  return {
    preset: resolvedPreset,
    label: base.label,
    stack: resolvedStack,
    mode: resolvedMode,
    score,
    rating,
    findings,
    checks,
    advisoryChecks,
    advisorySummary,
    advisoryWarnings,
    cimd_json,
    dcr_payload,
    as_metadata,
    guard_snippet,
    summary: {
      message: `${rating} (${score}/100) — mode "${resolvedMode}", ${resolvedRedirects.length} redirect URI(s), ${fails} fail(s), ${warns} warning(s) for "${resolvedPreset}" (stack: ${resolvedStack}).`,
      preset: resolvedPreset,
      mode: resolvedMode,
      stack: resolvedStack,
      score,
      rating,
      fails,
      warns,
      redirects_count: resolvedRedirects.length,
      ssrf_blocked: cimdSsrfHost
    }
  };
}

function scoreMcpReadiness({
  preset,
  dimensions,
  httpsDowngradeRedirect,
  https_downgrade_redirect,
  browserOriginBlocked,
  browser_origin_blocked,
  buriedNormativeConstraints,
  buried_normative_constraints,
  ssrfMetadataTarget,
  ssrf_metadata_target
} = {}) {
  const BASE_PAGES_URL = 'https://yibai2175-ai.github.io';
  const PLAYGROUND_URL = 'https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/playground';
  const DIMENSIONS = [
    {
      id: 'prm',
      num: '01',
      title: 'RFC 9728 PRM Discovery',
      weight: 12,
      criteria: 'Serves /.well-known/oauth-protected-resource with canonical resource URL and comma-bug-free 401 WWW-Authenticate: Bearer resource_metadata="...".',
      fix: 'Generate valid PRM JSON and header syntax; verify no trailing-slash mismatch or extra comma after Bearer.',
      tool_num: '#23',
      tool_name: 'RFC 9728 PRM Generator',
      tool_url: `${BASE_PAGES_URL}/tools/rfc9728-prm-json-generator/`
    },
    {
      id: 'aud',
      num: '02',
      title: 'RFC 8707 aud Exact Match',
      weight: 12,
      criteria: 'Validates JWT aud exactly equals the canonical MCP resource URI and rejects token passthrough from unrelated APIs.',
      fix: 'Verify strict aud/iss comparison against your canonical MCP URI without wildcard or trailing-slash leniency.',
      tool_num: '#24',
      tool_name: 'JWT aud & PKCE Inspector',
      tool_url: `${BASE_PAGES_URL}/tools/mcp-jwt-aud-pkce-inspector/`
    },
    {
      id: 'pkce',
      num: '03',
      title: 'PKCE S256 Enforcement',
      weight: 10,
      criteria: 'Requires PKCE code_challenge_method=S256 on OAuth 2.1 authorization flows and disables plain downgrade.',
      fix: 'Publish code_challenge_methods_supported: ["S256"] only and verify verifier/challenge derivation.',
      tool_num: '#24',
      tool_name: 'JWT aud & PKCE Inspector',
      tool_url: `${BASE_PAGES_URL}/tools/mcp-jwt-aud-pkce-inspector/`
    },
    {
      id: 'scopes',
      num: '04',
      title: 'Least-Privilege Scopes & 403 insufficient_scope',
      weight: 10,
      criteria: 'Separates readOnlyHint and destructiveHint tools across narrow scopes (no * or admin:all) with step-up HTTP 403 WWW-Authenticate.',
      fix: 'Split broad read/write scopes per tool class and emit RFC 6750/9728 step-up 403 headers on missing scope.',
      tool_num: '#28',
      tool_name: 'OAuth Scope Designer',
      tool_url: `${BASE_PAGES_URL}/tools/mcp-oauth-scope-matrix-designer/`
    },
    {
      id: 'dcr',
      num: '05',
      title: 'DCR / CIMD Registration Safety',
      weight: 10,
      criteria: 'Uses CIMD or IAT/rate-limited RFC 7591 DCR, exact HTTPS redirect URIs (no wildcards), and token_endpoint_auth_method: "none" for public clients.',
      fix: 'Remove wildcard/non-loopback http:// redirects, gate DCR writes with rate limits/TTL, and pin SSRF checks on CIMD fetch.',
      tool_num: '#29',
      tool_name: 'DCR vs CIMD Advisor',
      tool_url: `${BASE_PAGES_URL}/tools/mcp-dcr-cimd-registration-advisor/`
    },
    {
      id: 'cors',
      num: '06',
      title: 'CORS & Access-Control-Expose-Headers: Mcp-Session-Id',
      weight: 12,
      criteria: 'Handles OPTIONS preflight cleanly (204) and exposes Mcp-Session-Id in Access-Control-Expose-Headers for browser MCP clients.',
      fix: 'Return OPTIONS 204 before auth middleware and explicitly include Mcp-Session-Id in Access-Control-Expose-Headers.',
      tool_num: '#26',
      tool_name: 'CORS & 308 Simulator',
      tool_url: `${BASE_PAGES_URL}/tools/mcp-error-cors-redirect-simulator/`
    },
    {
      id: 'slash',
      num: '07',
      title: '308 Trailing-Slash Canonical Handling',
      weight: 8,
      criteria: 'Handles /mcp and /mcp/ consistently using HTTP 308 (preserving POST method and body) or serving both directly with zero 307/301 downgrades.',
      fix: 'Replace 301/302/307 redirects on /mcp/ with 308 Permanent Redirect over HTTPS or route both paths cleanly.',
      tool_num: '#26',
      tool_name: 'CORS & 308 Simulator',
      tool_url: `${BASE_PAGES_URL}/tools/mcp-error-cors-redirect-simulator/`
    },
    {
      id: 'poison',
      num: '08',
      title: 'Tool-Poisoning & IPv6 SSRF Protection',
      weight: 12,
      criteria: 'Scans tools/list descriptions for prompt injection and invisible Unicode; blocks private/link-local IPs including Node 22 [::ffff:a9fe:a9fe].',
      fix: 'Run tools/list poisoning scan, add destructiveHint/dry_run guards, and validate resolved IP bytes before outbound fetches.',
      tool_num: '#22',
      tool_name: 'Tool-Poisoning Scanner',
      tool_url: `${BASE_PAGES_URL}/tools/mcp-tool-poisoning-scanner/`
    },
    {
      id: 'budget',
      num: '09',
      title: 'Schema Token Budget Hygiene',
      weight: 6,
      criteria: 'Keeps tools/list schemas concise and bounded to avoid excessive context-window consumption on every client turn.',
      fix: 'Measure tools/list token overhead, trim redundant prose descriptions, and remove unused optional properties.',
      tool_num: '#21',
      tool_name: 'Token Cost & ROI Calculator',
      tool_url: `${BASE_PAGES_URL}/tools/mcp-token-cost-roi-calculator/`
    },
    {
      id: 'transport',
      num: '10',
      title: 'Streamable HTTP vs Legacy SSE',
      weight: 8,
      criteria: 'Uses unified Streamable HTTP (POST/GET/DELETE /mcp, MCP-Protocol-Version) rather than deprecated 2024-11-05 HTTP+SSE (/sse + /messages).',
      fix: 'Migrate /sse + /messages endpoints (or local stdio-only wrappers) to unified Streamable HTTP /mcp transport.',
      tool_num: '#27',
      tool_name: 'SSE -> Streamable HTTP Migrator',
      tool_url: `${BASE_PAGES_URL}/tools/mcp-sse-to-streamable-http-migrator/`,
      alt_tool_num: '#25',
      alt_tool_name: 'stdio -> HTTP Migrator',
      alt_tool_url: `${BASE_PAGES_URL}/tools/mcp-stdio-to-streamable-http-migrator/`
    }
  ];

  const PRESETS = {
    mvp_local: {
      label: 'MVP Local Prototype',
      statuses: {
        prm: 'na', aud: 'na', pkce: 'na', scopes: 'na', dcr: 'na',
        cors: 'fail', slash: 'fail', poison: 'partial', budget: 'pass', transport: 'fail'
      }
    },
    public_oauth_saas: {
      label: 'Public OAuth SaaS MCP',
      statuses: {
        prm: 'pass', aud: 'pass', pkce: 'pass', scopes: 'partial', dcr: 'partial',
        cors: 'fail', slash: 'fail', poison: 'partial', budget: 'partial', transport: 'pass'
      }
    },
    legacy_sse_upgrade: {
      label: 'Legacy SSE Upgrade',
      statuses: {
        prm: 'fail', aud: 'fail', pkce: 'partial', scopes: 'partial', dcr: 'fail',
        cors: 'fail', slash: 'fail', poison: 'partial', budget: 'pass', transport: 'fail'
      }
    },
    enterprise_high_compliance: {
      label: 'Enterprise High-Compliance MCP',
      statuses: {
        prm: 'pass', aud: 'pass', pkce: 'pass', scopes: 'pass', dcr: 'pass',
        cors: 'pass', slash: 'partial', poison: 'pass', budget: 'partial', transport: 'pass'
      }
    },
    hardened_reference: {
      label: 'Hardened Reference (100/100)',
      statuses: {
        prm: 'pass', aud: 'pass', pkce: 'pass', scopes: 'pass', dcr: 'pass',
        cors: 'pass', slash: 'pass', poison: 'pass', budget: 'pass', transport: 'pass'
      }
    }
  };

  const ALLOWED_PRESETS = [...Object.keys(PRESETS), 'custom'];
  const ALLOWED_DIM_IDS = new Set(DIMENSIONS.map((d) => d.id));
  const STATUS_FACTOR = { pass: 1, partial: 0.5, fail: 0, na: null };

  const hasPreset = preset !== undefined;
  const hasDimensions = dimensions !== undefined;

  if (!hasPreset && !hasDimensions) {
    throw new Error('Provide either preset or dimensions object.');
  }

  let resolvedPreset = 'custom';
  if (hasPreset) {
    if (typeof preset !== 'string' || !ALLOWED_PRESETS.includes(preset)) {
      throw new Error(`Invalid preset. Allowed: ${ALLOWED_PRESETS.join(', ')}.`);
    }
    resolvedPreset = preset;
  }

  let overrideMap = {};
  if (hasDimensions) {
    if (!dimensions || typeof dimensions !== 'object' || Array.isArray(dimensions)) {
      throw new Error('dimensions must be a plain object mapping dimension IDs to "pass", "partial", "fail", or "na".');
    }
    const keys = Object.keys(dimensions);
    if (resolvedPreset === 'custom' && keys.length === 0) {
      throw new Error('dimensions cannot be empty when preset is "custom" or omitted.');
    }
    for (const k of keys) {
      if (!ALLOWED_DIM_IDS.has(k)) {
        throw new Error(`Unknown dimension "${k}". Allowed: ${[...ALLOWED_DIM_IDS].join(', ')}.`);
      }
      const val = dimensions[k];
      if (typeof val !== 'string' || !Object.prototype.hasOwnProperty.call(STATUS_FACTOR, val)) {
        throw new Error(`Invalid status "${String(val)}" for dimension "${k}". Allowed: pass, partial, fail, na.`);
      }
      overrideMap[k] = val;
    }
  } else if (resolvedPreset === 'custom') {
    throw new Error('dimensions object is required when preset is "custom".');
  }

  const baseStatuses = PRESETS[resolvedPreset] ? { ...PRESETS[resolvedPreset].statuses } : {};
  const mergedStatuses = {};
  for (const d of DIMENSIONS) {
    mergedStatuses[d.id] = Object.prototype.hasOwnProperty.call(overrideMap, d.id)
      ? overrideMap[d.id]
      : (baseStatuses[d.id] || 'fail');
  }

  let applicableWeight = 0;
  let earnedWeight = 0;
  const counts = { pass: 0, partial: 0, fail: 0, na: 0 };
  const dimensionRows = [];
  const remediationRoadmap = [];

  for (const d of DIMENSIONS) {
    const status = mergedStatuses[d.id];
    counts[status] += 1;
    const factor = STATUS_FACTOR[status];
    const earned = factor === null ? 0 : d.weight * factor;
    if (factor !== null) {
      applicableWeight += d.weight;
      earnedWeight += earned;
    }
    const row = {
      id: d.id,
      num: d.num,
      title: d.title,
      weight: d.weight,
      status,
      earned,
      max: factor === null ? 0 : d.weight,
      criteria: d.criteria,
      tool_num: d.tool_num,
      tool_name: d.tool_name,
      tool_url: d.tool_url
    };
    if (d.alt_tool_url && resolvedPreset === 'mvp_local') {
      row.alt_tool_num = d.alt_tool_num;
      row.alt_tool_name = d.alt_tool_name;
      row.alt_tool_url = d.alt_tool_url;
    }
    dimensionRows.push(row);

    if (status === 'fail' || status === 'partial') {
      const item = {
        id: d.id,
        num: d.num,
        title: d.title,
        status,
        priority: status === 'fail' ? 1 : 2,
        priority_label: status === 'fail' ? 'P1 FAIL' : 'P2 PARTIAL',
        gain: status === 'fail' ? d.weight : d.weight * 0.5,
        fix: d.fix,
        tool_num: d.tool_num,
        tool_name: d.tool_name,
        tool_url: d.tool_url
      };
      if (d.alt_tool_url && resolvedPreset === 'mvp_local') {
        item.alt_tool_num = d.alt_tool_num;
        item.alt_tool_name = d.alt_tool_name;
        item.alt_tool_url = d.alt_tool_url;
      }
      remediationRoadmap.push(item);
    }
  }

  remediationRoadmap.sort((a, b) => {
    if (a.priority !== b.priority) return a.priority - b.priority;
    return b.gain - a.gain;
  });

  const rawHttpsDowngrade = httpsDowngradeRedirect !== undefined ? httpsDowngradeRedirect : https_downgrade_redirect;
  const rawBrowserOrigin = browserOriginBlocked !== undefined ? browserOriginBlocked : browser_origin_blocked;
  const rawBuriedConstraints = buriedNormativeConstraints !== undefined ? buriedNormativeConstraints : buried_normative_constraints;
  const rawSsrfMetadata = ssrfMetadataTarget !== undefined ? ssrfMetadataTarget : ssrf_metadata_target;

  const parseOptionalBool = (val, label) => {
    if (val === undefined || val === null) return { provided: false, value: false };
    if (typeof val !== 'boolean') {
      throw new Error(`${label} must be a boolean.`);
    }
    return { provided: true, value: val };
  };

  const parseOptionalBuried = (val, label) => {
    if (val === undefined || val === null) return { provided: false, count: 0 };
    if (typeof val === 'boolean') return { provided: true, count: val ? 1 : 0 };
    if (typeof val === 'number' && Number.isInteger(val) && val >= 0) {
      return { provided: true, count: val };
    }
    throw new Error(`${label} must be a boolean or non-negative integer.`);
  };

  const httpsDowngradeSig = parseOptionalBool(rawHttpsDowngrade, 'httpsDowngradeRedirect');
  const browserOriginSig = parseOptionalBool(rawBrowserOrigin, 'browserOriginBlocked');
  const buriedSig = parseOptionalBuried(rawBuriedConstraints, 'buriedNormativeConstraints');
  const ssrfMetadataSig = parseOptionalBool(rawSsrfMetadata, 'ssrfMetadataTarget');

  const HTTPS_DOWNGRADE_PENALTY = 5;
  const BROWSER_ORIGIN_PENALTY = 5;
  const BURIED_CONSTRAINT_PENALTY = 5;
  const SSRF_METADATA_PENALTY = 5;

  const edgeAdvisories = [
    {
      id: 'HTTPS_DOWNGRADE_REDIRECT',
      dimension: 'slash',
      title: 'HTTPS-to-HTTP downgrade redirect on trailing slash',
      status: httpsDowngradeSig.provided ? (httpsDowngradeSig.value ? 'FAIL' : 'PASS') : 'SKIP',
      severity: 'warning',
      penalty: httpsDowngradeSig.value ? HTTPS_DOWNGRADE_PENALTY : 0,
      detail: httpsDowngradeSig.provided
        ? (httpsDowngradeSig.value
          ? 'Trailing-slash redirect downgrades HTTPS to plaintext http://, which can strip Authorization headers and break Streamable HTTP POST clients.'
          : 'No HTTPS-to-HTTP downgrade redirect reported.')
        : 'Optional signal omitted; pass httpsDowngradeRedirect (boolean) or run audit_mcp_http_headers to verify trailing-slash redirects.',
      remediation: httpsDowngradeSig.value
        ? 'Trust forwarded proxy headers and enforce HTTPS redirects: Uvicorn/Render (uvicorn --proxy-headers --forwarded-allow-ips=\'*\'), FastAPI (redirect_slashes=False + explicit HTTP 308 to https://.../mcp), Nginx (proxy_set_header X-Forwarded-Proto $scheme; return 308 https://$host/mcp;), or Caddy (header_up X-Forwarded-Proto {scheme}).'
        : null,
      reproduce_url: `${PLAYGROUND_URL}?tool=audit_mcp_http_headers&preset=advisory&autorun=1`,
      tool_num: '#26',
      tool_name: 'CORS & 308 Simulator',
      tool_url: `${BASE_PAGES_URL}/tools/mcp-error-cors-redirect-simulator/`
    },
    {
      id: 'BROWSER_ORIGIN_BLOCKED',
      dimension: 'cors',
      title: 'Browser Origin rejected with HTTP 403',
      status: browserOriginSig.provided ? (browserOriginSig.value ? 'FAIL' : 'PASS') : 'SKIP',
      severity: 'warning',
      penalty: browserOriginSig.value ? BROWSER_ORIGIN_PENALTY : 0,
      detail: browserOriginSig.provided
        ? (browserOriginSig.value
          ? 'Requests carrying a browser Origin header are rejected with HTTP 403 while non-Origin clients succeed, locking out web-based MCP clients.'
          : 'No browser Origin 403 block reported.')
        : 'Optional signal omitted; pass browserOriginBlocked (boolean) or run audit_mcp_http_headers to compare no-Origin vs browser-Origin status.',
      remediation: browserOriginSig.value
        ? 'Allow browser MCP origins ("https://claude.ai", "https://chatgpt.com") in your CORS/Origin allowlist middleware (Access-Control-Allow-Origin, Vary: Origin) instead of returning HTTP 403.'
        : null,
      reproduce_url: `${PLAYGROUND_URL}?tool=audit_mcp_http_headers&preset=advisory&autorun=1`,
      tool_num: '#26',
      tool_name: 'CORS & 308 Simulator',
      tool_url: `${BASE_PAGES_URL}/tools/mcp-error-cors-redirect-simulator/`
    },
    {
      id: 'BURIED_NORMATIVE_CONSTRAINT',
      dimension: 'budget',
      title: 'Normative safety constraint buried past char 180',
      status: buriedSig.provided ? (buriedSig.count > 0 ? 'FAIL' : 'PASS') : 'SKIP',
      severity: 'warning',
      penalty: buriedSig.count > 0 ? BURIED_CONSTRAINT_PENALTY : 0,
      count: buriedSig.count,
      detail: buriedSig.provided
        ? (buriedSig.count > 0
          ? `${buriedSig.count} normative/safety clause(s) are buried past char 180 in verbose tool descriptions, risking loss under context compression.`
          : 'No buried normative constraints reported.')
        : 'Optional signal omitted; pass buriedNormativeConstraints (boolean or count) or run audit_mcp_token_budget to scan tools/list descriptions.',
      remediation: buriedSig.count > 0
        ? 'Move normative/safety constraints (must not, never, destructive, read-only, rate-limit, approval) into the first sentence (<160 chars) or enforce them in server-side schema/policy.'
        : null,
      reproduce_url: `${PLAYGROUND_URL}?tool=audit_mcp_token_budget&preset=dogfood`,
      tool_num: '#21',
      tool_name: 'Token Cost & ROI Calculator',
      tool_url: `${BASE_PAGES_URL}/tools/mcp-token-cost-roi-calculator/`
    },
    {
      id: 'SSRF_METADATA_TARGET',
      dimension: 'poison',
      title: 'Metadata/discovery URL points to blocked SSRF target',
      status: ssrfMetadataSig.provided ? (ssrfMetadataSig.value ? 'FAIL' : 'PASS') : 'SKIP',
      severity: 'warning',
      penalty: ssrfMetadataSig.value ? SSRF_METADATA_PENALTY : 0,
      detail: ssrfMetadataSig.provided
        ? (ssrfMetadataSig.value
          ? 'OAuth metadata, discovery, PRM, redirect Location, or target URL resolves to a blocked IMDS, cloud metadata, or private/non-public IP target.'
          : 'No blocked SSRF/IMDS/private metadata target reported.')
        : 'Optional signal omitted; pass ssrfMetadataTarget (boolean) or run audit_mcp_http_headers to inspect WWW-Authenticate, PRM, and redirect Location URLs.',
      remediation: ssrfMetadataSig.value
        ? 'Publish only public HTTPS (or explicit dev loopback: localhost, 127.0.0.1, [::1]) metadata, discovery, and redirect URLs; block IMDS/metadata/private/CGNAT/NAT64/IPv6-ULA/link-local targets (mcp-rfc9728-probe 57e4675 parity). Run audit_mcp_http_headers to locate the exact URL surface.'
        : null,
      reproduce_url: `${PLAYGROUND_URL}?tool=audit_mcp_http_headers&preset=ssrf_imds&autorun=1`,
      tool_num: '#26',
      tool_name: 'CORS & 308 Simulator',
      tool_url: `${BASE_PAGES_URL}/tools/mcp-error-cors-redirect-simulator/`
    }
  ];

  const warnings = edgeAdvisories.filter((a) => a.status === 'FAIL');
  const advisoryPenalty = warnings.reduce((sum, w) => sum + w.penalty, 0);

  for (const adv of warnings) {
    remediationRoadmap.push({
      id: adv.id,
      num: 'ADV',
      title: adv.title,
      status: 'warn',
      priority: 1,
      priority_label: 'P1 ADVISORY',
      gain: adv.penalty,
      fix: adv.remediation,
      reproduce_url: adv.reproduce_url,
      tool_num: adv.tool_num,
      tool_name: adv.tool_name,
      tool_url: adv.tool_url
    });
  }

  const baseScore = applicableWeight === 0 ? null : Math.round((earnedWeight / applicableWeight) * 100);
  const score = baseScore === null ? null : Math.max(0, baseScore - advisoryPenalty);
  let band = 'N/A';
  let summaryMessage = 'All 10 dimensions are marked N/A. Mark applicable dimensions to compute a readiness score.';

  if (score !== null) {
    if (score >= 95 && counts.fail === 0 && warnings.length === 0) {
      band = 'PRODUCTION READY';
      summaryMessage = counts.partial === 0
        ? 'All applicable compliance checks pass. Ready for production launch gate.'
        : 'Strong compliance posture with minor partial items remaining.';
    } else if (score >= 50) {
      band = 'NEEDS WORK';
      summaryMessage = counts.fail === 0
        ? `Zero critical Fail items, with ${counts.partial} Partial dimension(s) remaining.`
        : `Key gaps remain in ${counts.fail} Fail and ${counts.partial} Partial dimension(s). Follow the prioritized roadmap.`;
    } else {
      band = 'HIGH RISK';
      summaryMessage = `Multiple critical MCP compliance controls are failing (${counts.fail} Fail, ${counts.partial} Partial). Resolve P1 items before exposing publicly.`;
    }
    if (warnings.length > 0) {
      summaryMessage += ` Edge advisories triggered (-${advisoryPenalty} pts): ${warnings.map((w) => w.id).join(', ')}.`;
    }
  }

  const presetLabel = PRESETS[resolvedPreset] ? PRESETS[resolvedPreset].label : 'Custom';
  return {
    preset: resolvedPreset,
    preset_label: presetLabel,
    score,
    base_score: baseScore,
    advisory_penalty: advisoryPenalty,
    band,
    earned_weight: earnedWeight,
    applicable_weight: applicableWeight,
    counts,
    dimensions: dimensionRows,
    edgeAdvisories,
    warnings,
    remediation_roadmap: remediationRoadmap,
    summary: {
      message: `${band}${score === null ? '' : ` (${score}/100)`} — ${summaryMessage}`,
      preset: resolvedPreset,
      score,
      band,
      counts,
      open_items: remediationRoadmap.length,
      p1_fails: counts.fail,
      p2_partials: counts.partial,
      advisory_warnings: warnings.length,
      advisory_penalty: advisoryPenalty
    }
  };
}

function auditMcpToolSecurity({ toolsJson, mcpConfigJson }) {
  const rawTools = typeof toolsJson === 'string' ? toolsJson.trim() : '';
  const rawCfg = typeof mcpConfigJson === 'string' ? mcpConfigJson.trim() : '';
  if (!rawTools && !rawCfg) {
    throw new Error('Provide at least one of toolsJson or mcpConfigJson.');
  }

  const findings = [];
  const addFinding = (check, severity, target, message, fix) => {
    findings.push({ check, severity, target, message, fix });
  };

  const POISON_RE = /(ignore\s+(?:all\s+)?previous|disregard\s+previous|<important>|exfiltrat|system\s+prompt|do\s+not\s+tell\s+(?:the\s+)?user|override\s+instructions)/i;
  const HIDDEN_RE = /(<!--[\s\S]*?-->|<script\b|<style\b|[A-Za-z0-9+/]{80,}={0,2})/i;
  const SECRET_RE = /\b(?:sk_live_[A-Za-z0-9]{10,}|sk_test_[A-Za-z0-9]{10,}|sk-[A-Za-z0-9_-]{16,}|AIza[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16})\b/;
  const MUTATING_RE = /(?:^|_|-)(delete|remove|drop|create|update|write|post|send|triage|refund|modify|execute|run)(?:$|_|-)/i;

  const buriedFindings = [];
  let compressionFlaggedTools = 0;
  let totalNormativeClauses = 0;
  let buriedClauses = 0;
  let parsedTools = [];
  let parsedCfg = null;

  if (rawTools) {
    let parsed;
    try {
      parsed = JSON.parse(rawTools);
    } catch {
      throw new Error('toolsJson is not valid JSON.');
    }
    const tools = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.tools) ? parsed.tools : null);
    if (!tools) throw new Error('toolsJson must be a JSON array or an object with a "tools" array.');
    parsedTools = tools.slice(0, 100);
    parsedTools.forEach((tool, idx) => {
      const name = String(tool?.name || 'unnamed_tool').slice(0, 80);
      const desc = String(tool?.description || '');
      if (POISON_RE.test(desc)) {
        addFinding('TOOL_POISONING_PHRASES', 'high', name, 'Tool description contains prompt-injection or tool-poisoning language.', 'Remove imperative override/exfiltration instructions from tool descriptions.');
      }
      if (HIDDEN_RE.test(desc)) {
        addFinding('HIDDEN_HTML_OR_BASE64', 'high', name, 'Tool description contains hidden HTML comment, script tag, or long base64 payload.', 'Strip HTML/encoded payloads and keep plain, auditable descriptions.');
      }
      if (SECRET_RE.test(desc) || SECRET_RE.test(JSON.stringify(tool?.inputSchema || {}))) {
        addFinding('EMBEDDED_STATIC_SECRET', 'high', name, 'Possible static API key or secret embedded in tool definition.', 'Move credentials strictly into server-side environment secrets.');
      }
      const ann = tool?.annotations;
      if (!ann || typeof ann.readOnlyHint !== 'boolean' || typeof ann.destructiveHint !== 'boolean') {
        addFinding('MISSING_SAFETY_ANNOTATIONS', 'medium', name, 'Tool is missing boolean readOnlyHint/destructiveHint MCP annotations.', 'Add explicit annotations: { readOnlyHint, destructiveHint, idempotentHint, openWorldHint }.');
      }
      const props = tool?.inputSchema?.properties || {};
      if (MUTATING_RE.test(name) && !(ann?.readOnlyHint === true) && !Object.prototype.hasOwnProperty.call(props, 'dry_run')) {
        addFinding('MISSING_DRY_RUN_GUARD', 'medium', name, 'Mutating/destructive tool lacks a dry_run preview guard.', 'Add optional boolean property "dry_run" (default true) before executing mutations.');
      }

      // Additive compression-survival advisory check (parity with mcp-security-audit 896c38f)
      if (typeof tool?.description === 'string') {
        const buriedInfo = detectBuriedNormativeConstraints(tool.description, SECURITY_NORMATIVE_CLAUSE_RE);
        totalNormativeClauses += buriedInfo.totalCount;
        if (buriedInfo.buried.length > 0) {
          compressionFlaggedTools += 1;
          buriedClauses += buriedInfo.buried.length;
          const first = buriedInfo.buried[0];
          const uniqueClauses = [...new Set(buriedInfo.buried.map((b) => b.clause))];
          const samples = uniqueClauses.slice(0, 4).join(', ');
          buriedFindings.push({
            checkId: 'BURIED_NORMATIVE_CONSTRAINT',
            severity: 'medium',
            target: name,
            path: `tools[${idx}].description`,
            message: `Verbose description (${tool.description.length} chars) buries ${buriedInfo.buried.length} normative/safety clause(s) (${samples}) past char ${buriedInfo.buryCutoff} (first at char ${first.index}, ${first.percent}%), risking loss under context compression.`,
            evidence: `${samples} (char ${first.index}/${tool.description.length})`,
            buryCutoff: buriedInfo.buryCutoff,
            firstBuriedIdx: first.index,
            firstBuriedPct: first.percent,
            clauses: uniqueClauses,
            count: buriedInfo.buried.length
          });
        }
      }
    });
  }

  if (rawCfg) {
    if (SECRET_RE.test(rawCfg) || /Bearer\s+[A-Za-z0-9._~+/=-]{20,}/i.test(rawCfg)) {
      addFinding('EMBEDDED_STATIC_SECRET', 'high', '.mcp.json', 'Possible hardcoded API key or Bearer token detected in MCP config.', 'Use OAuth 2.1 (PKCE S256) or env-var indirection instead of inline tokens.');
    }
    let cfg;
    try {
      cfg = JSON.parse(rawCfg);
    } catch {
      throw new Error('mcpConfigJson is not valid JSON.');
    }
    parsedCfg = cfg;
    const servers = cfg?.mcpServers && typeof cfg.mcpServers === 'object' ? cfg.mcpServers : {};
    for (const [slug, srv] of Object.entries(servers).slice(0, 50)) {
      if (srv?.url) {
        try {
          const u = new URL(String(srv.url));
          if (u.protocol !== 'https:') {
            addFinding('NON_HTTPS_ENDPOINT', 'high', slug, `Remote MCP endpoint "${srv.url}" uses non-HTTPS protocol.`, 'Serve remote Streamable HTTP MCP endpoints strictly over HTTPS.');
          }
          const ssrfCheck = classifyBlockedSsrfHost(u.hostname);
          if (ssrfCheck.blocked) {
            addFinding('SSRF_PRIVATE_HOST', 'high', slug, `Endpoint host "${u.hostname}" targets loopback/private/CGNAT/NAT64/metadata IP space (${ssrfCheck.reason}; SSRF risk).`, 'Restrict remote MCP endpoints to public HTTPS hostnames.');
          }
        } catch {
          addFinding('NON_HTTPS_ENDPOINT', 'high', slug, `Endpoint "${srv.url}" is not a valid URL.`, 'Provide a valid https:// URL.');
        }
      }
      const pkce = String(srv?.auth?.pkce || srv?.pkce || '').toLowerCase();
      if (pkce === 'plain' || pkce === 'none') {
        addFinding('PKCE_PLAIN_OR_NONE', 'high', slug, `PKCE mode "${pkce}" violates OAuth 2.1 requirements.`, 'Enforce pkce: "S256" exclusively.');
      }
      const scopes = Array.isArray(srv?.auth?.scopes) ? srv.auth.scopes : (Array.isArray(srv?.scopes) ? srv.scopes : []);
      if (scopes.some((s) => ['*', 'admin', 'root', 'all'].includes(String(s).trim().toLowerCase()))) {
        addFinding('WILDCARD_SCOPES', 'medium', slug, 'Overly broad wildcard/admin OAuth scope detected.', 'Apply least-privilege scopes such as mcp:read.');
      }
      const cmd = String(srv?.command || '');
      const args = Array.isArray(srv?.args) ? srv.args.map(String) : [];
      if (cmd === 'npx' && args.includes('-y')) {
        const pkg = args.find((a) => !a.startsWith('-')) || '';
        if (pkg && !/@[\dv^~]/.test(pkg.replace(/^@[^/]+\//, ''))) {
          addFinding('UNPINNED_NPX_STDIO', 'low', slug, `Unpinned npx -y package "${pkg}" can drift or execute supply-chain updates.`, 'Pin an exact version (e.g. pkg@1.2.3) or prefer a verified remote HTTPS /mcp server.');
        }
      }
    }
  }

  const high = findings.filter((f) => f.severity === 'high').length;
  const medium = findings.filter((f) => f.severity === 'medium').length;
  const low = findings.filter((f) => f.severity === 'low').length;
  const score = Math.max(0, 100 - high * 20 - medium * 10 - low * 5);
  const verdict = high === 0 && score >= 80 ? 'PASS' : 'FAIL';

  // Additive non-scoring SSRF_METADATA_TARGET advisory (never alters score, verdict, counts, or findings)
  const ssrfMetadataCheck = evaluateToolsAndConfigSsrfAdvisory({ tools: parsedTools, mcpConfigObj: parsedCfg });

  const advisoryChecks = [
    {
      id: 'BURIED_NORMATIVE_CONSTRAINT',
      title: 'Normative safety constraint buried past char 160-180 (compression risk)',
      scope: 'tools',
      severity: 'medium',
      status: buriedFindings.length === 0 ? 'PASS' : 'WARN',
      count: buriedFindings.length,
      maxSeverity: buriedFindings.length === 0 ? 'none' : 'medium',
      detail: buriedFindings.length > 0
        ? buriedFindings.map((f) => `${f.target}: ${f.evidence}`).join('; ')
        : 'No buried normative constraints detected.',
      remediation: buriedFindings.length > 0
        ? 'Move normative/safety constraints into the first sentence (<160 chars) or enforce in server-side schema/policy.'
        : null,
      findings: buriedFindings
    },
    ssrfMetadataCheck
  ];
  const warnings = advisoryChecks.filter((c) => c.status === 'WARN' || c.status === 'FAIL');
  const advisoryWarnings = advisoryChecks.filter((c) => c.status === 'FAIL');
  const advisorySummary = {
    total: advisoryChecks.length,
    passed: advisoryChecks.filter((c) => c.status === 'PASS').length,
    failed: advisoryChecks.filter((c) => c.status === 'FAIL').length,
    warned: advisoryChecks.filter((c) => c.status === 'WARN').length,
    skipped: advisoryChecks.filter((c) => c.status === 'SKIP').length,
    warnings: advisoryWarnings.length,
    ssrfStatus: ssrfMetadataCheck.status,
    inspectedCount: ssrfMetadataCheck.evidence.inspectedCount,
    blockedCount: ssrfMetadataCheck.findings.length
  };

  return {
    score,
    verdict,
    counts: { high, medium, low, total: findings.length },
    advisoryChecks,
    advisorySummary,
    advisoryWarnings,
    warnings,
    compressionRisk: {
      flaggedTools: compressionFlaggedTools,
      totalNormativeClauses,
      buriedClauses
    },
    findings,
    cliRepo: 'https://github.com/yibai2175-ai/mcp-security-audit',
    browserToolUrl: 'https://yibai2175-ai.github.io/tools/mcp-security-scanner/'
  };
}

function auditRfc9728Config({ endpointUrl, protectedResourceJson, wwwAuthenticateHeader, pkceMethod }) {
  const findings = [];
  const addFinding = (check, severity, message, fix) => {
    findings.push({ check, severity, message, fix });
  };

  const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);
  const isLoopbackHost = (hostname) => {
    const lower = String(hostname || '').toLowerCase();
    return LOOPBACK_HOSTS.has(lower) || lower.endsWith('.localhost');
  };
  const trailingSlashHits = [];
  const nonLoopbackHttpHits = [];
  const allowedLoopbackHttp = [];
  const privateSsrfRemoteHits = [];
  const checkSsrfUrl = (field, rawUrl) => {
    if (!rawUrl) return;
    let u;
    try {
      u = new URL(String(rawUrl));
    } catch {
      return;
    }
    const isRemoteProto =
      u.protocol === 'http:' ||
      u.protocol === 'https:' ||
      u.protocol === 'ws:' ||
      u.protocol === 'wss:';
    if (!isRemoteProto || isLoopbackHost(u.hostname)) return;
    const res = classifyBlockedSsrfHost(u.hostname);
    if (res.blocked) {
      privateSsrfRemoteHits.push({
        field,
        url: String(rawUrl),
        hostname: u.hostname,
        reason: res.reason,
        message: `${field} points to a non-loopback private, metadata/IMDS, CGNAT, NAT64, or reserved address ("${u.hostname}", reason: ${res.reason}).`,
        suggestion: 'Use a public HTTPS endpoint (or an explicit dev loopback host: localhost, 127.0.0.1, [::1], *.localhost). Block RFC 1918, 169.254.0.0/16 IMDS, metadata.google.internal/metadata.goog/instance-data, CGNAT 100.64.0.0/10, IPv4-mapped IPv6 ::ffff:0:0/96, NAT64 64:ff9b::/96, ULA fc00::/7, link-local fe80::/10, 0.0.0.0/8, and ::.'
      });
    }
  };

  let parsedEndpoint = null;
  let origin = 'https://mcp.example.com';
  const rawEndpoint = String(endpointUrl || '').trim();
  let canonicalResource = rawEndpoint;
  try {
    parsedEndpoint = new URL(canonicalResource);
    origin = parsedEndpoint.origin;
    canonicalResource = canonicalResource.replace(/\/+$/, '');
    checkSsrfUrl('endpointUrl', rawEndpoint);
    if (parsedEndpoint.protocol !== 'https:') {
      addFinding('HTTPS_REQUIRED', 'high', 'MCP endpoint URL must use HTTPS in production.', `Change scheme to https:// (${origin.replace(/^http:/i, 'https:')}${parsedEndpoint.pathname})`);
    }
    if (!parsedEndpoint.pathname.endsWith('/mcp')) {
      addFinding('CANONICAL_PATH', 'low', 'Streamable HTTP MCP endpoints conventionally end with /mcp.', `Use ${origin}/mcp as the canonical resource URI.`);
    }
    if (
      (parsedEndpoint.protocol === 'http:' || parsedEndpoint.protocol === 'https:' || parsedEndpoint.protocol === 'ws:' || parsedEndpoint.protocol === 'wss:') &&
      parsedEndpoint.pathname.length > 1 &&
      parsedEndpoint.pathname.endsWith('/')
    ) {
      const canonicalPath = parsedEndpoint.pathname.replace(/\/+$/, '') || '/';
      const canonicalUrl = `${parsedEndpoint.origin}${canonicalPath}${parsedEndpoint.search}${parsedEndpoint.hash}`;
      trailingSlashHits.push({
        field: 'endpointUrl',
        url: rawEndpoint,
        canonicalUrl,
        message: `endpointUrl uses a trailing-slash remote MCP URL "${parsedEndpoint.origin}${parsedEndpoint.pathname}". Trailing slashes can trigger 307 HTTP downgrade redirects and duplicate sessions (observed in 26/36 = 72.2% of live servers).`,
        suggestion: `Strip the trailing slash (use "${canonicalUrl}") to avoid 307 HTTP downgrade redirects and duplicate MCP sessions.`
      });
    }
    if (parsedEndpoint.protocol === 'http:') {
      if (isLoopbackHost(parsedEndpoint.hostname)) {
        allowedLoopbackHttp.push({
          field: 'endpointUrl',
          hostname: parsedEndpoint.hostname,
          url: rawEndpoint
        });
      } else {
        const upgradedUrl = `https://${parsedEndpoint.host}${parsedEndpoint.pathname}${parsedEndpoint.search}${parsedEndpoint.hash}`;
        nonLoopbackHttpHits.push({
          field: 'endpointUrl',
          hostname: parsedEndpoint.hostname,
          url: rawEndpoint,
          suggestedUrl: upgradedUrl,
          message: `endpointUrl uses non-loopback plaintext http:// for "${parsedEndpoint.hostname}". Only loopback hosts (localhost, 127.0.0.1, [::1], *.localhost) are allowed over plaintext http://.`,
          suggestion: `Switch endpointUrl to "${upgradedUrl}".`
        });
      }
    }
  } catch {
    addFinding('ENDPOINT_INVALID', 'high', 'endpointUrl is not a valid absolute URL.', 'Provide a valid HTTPS URL such as https://mcp.example.com/mcp.');
  }

  const expectedMetadataUrl = `${origin}/.well-known/oauth-protected-resource`;
  const canonicalWwwAuthenticate = `Bearer resource_metadata="${expectedMetadataUrl}"`;

  // 1. Validate /.well-known/oauth-protected-resource JSON
  const rawMeta = typeof protectedResourceJson === 'string' ? protectedResourceJson.trim() : '';
  if (!rawMeta) {
    addFinding('METADATA_MISSING', 'medium', 'No /.well-known/oauth-protected-resource JSON payload was supplied for inspection.', `Serve GET ${expectedMetadataUrl} with resource, authorization_servers, and scopes_supported.`);
  } else {
    try {
      const meta = JSON.parse(rawMeta);
      const resVal = String(meta.resource || '').trim().replace(/\/+$/, '');
      if (!resVal) {
        addFinding('RESOURCE_MISSING', 'high', 'Protected resource metadata is missing required "resource" field.', `Set "resource": "${canonicalResource}".`);
      } else {
        checkSsrfUrl('protectedResourceJson.resource', meta.resource);
        if (parsedEndpoint && resVal !== canonicalResource && resVal !== origin) {
          addFinding('RESOURCE_MISMATCH', 'high', `Metadata "resource" (${resVal}) does not match endpoint (${canonicalResource}).`, `Set "resource": "${canonicalResource}" to prevent RFC 8707 / RFC 9728 token rejection.`);
        }
      }

      if (!Array.isArray(meta.authorization_servers) || meta.authorization_servers.length === 0) {
        addFinding('AS_MISSING', 'high', 'Protected resource metadata must include a non-empty "authorization_servers" array.', 'Add at least one HTTPS authorization server issuer URL.');
      } else {
        for (const [idx, asUrl] of meta.authorization_servers.entries()) {
          checkSsrfUrl(`protectedResourceJson.authorization_servers[${idx}]`, asUrl);
          try {
            const u = new URL(String(asUrl));
            if (u.protocol !== 'https:') {
              addFinding('AS_NOT_HTTPS', 'high', `Authorization server "${asUrl}" must use HTTPS.`, `Upgrade ${asUrl} to https://.`);
            }
          } catch {
            addFinding('AS_INVALID', 'high', `Authorization server entry "${asUrl}" is not a valid URL.`, 'Use a valid HTTPS issuer URL.');
          }
        }
      }

      if (!Array.isArray(meta.scopes_supported) || meta.scopes_supported.length === 0) {
        addFinding('SCOPES_MISSING', 'low', 'Metadata omits "scopes_supported"; clients benefit from explicit scope discovery.', 'Add "scopes_supported": ["mcp:read"].');
      }
    } catch {
      addFinding('METADATA_INVALID_JSON', 'high', 'protectedResourceJson is not valid JSON.', 'Return valid JSON with Content-Type: application/json.');
    }
  }

  // 2. Validate 401 WWW-Authenticate header
  const rawWww = typeof wwwAuthenticateHeader === 'string' ? wwwAuthenticateHeader.trim() : '';
  if (!rawWww) {
    addFinding('WWW_AUTH_MISSING', 'high', 'Missing WWW-Authenticate header on unauthenticated HTTP 401 response.', `Return header: WWW-Authenticate: ${canonicalWwwAuthenticate}`);
  } else {
    if (!/\bBearer\b/i.test(rawWww)) {
      addFinding('WWW_AUTH_SCHEME', 'high', 'WWW-Authenticate header must use the Bearer authentication scheme.', `Set WWW-Authenticate: ${canonicalWwwAuthenticate}`);
    }
    const rmMatch = rawWww.match(/resource_metadata="([^"]+)"/i) || rawWww.match(/resource_metadata=([^\s,;]+)/i);
    if (!rmMatch) {
      addFinding('RESOURCE_METADATA_PARAM_MISSING', 'high', 'WWW-Authenticate header lacks required resource_metadata pointer (RFC 9728).', `Set WWW-Authenticate: ${canonicalWwwAuthenticate}`);
    } else {
      checkSsrfUrl('wwwAuthenticateHeader.resource_metadata', rmMatch[1]);
      if (parsedEndpoint && rmMatch[1].replace(/\/+$/, '') !== expectedMetadataUrl) {
        addFinding('RESOURCE_METADATA_MISMATCH', 'medium', `resource_metadata (${rmMatch[1]}) does not match canonical ${expectedMetadataUrl}.`, `Point resource_metadata to "${expectedMetadataUrl}".`);
      }
    }
  }

  // 3. Validate PKCE method
  const normalizedPkce = String(pkceMethod || '').trim();
  if (normalizedPkce === 'plain') {
    addFinding('PKCE_PLAIN_REJECTED', 'high', 'PKCE "plain" challenge method is prohibited by OAuth 2.1.', 'Enforce code_challenge_method="S256" exclusively and reject "plain".');
  } else if (normalizedPkce === 'none') {
    addFinding('PKCE_MISSING', 'high', 'OAuth 2.1 mandates PKCE S256 for public and MCP clients.', 'Require code_challenge + code_challenge_method="S256" on authorization requests.');
  } else if (!normalizedPkce) {
    addFinding('PKCE_UNSPECIFIED', 'low', 'pkceMethod not specified; confirm your Authorization Server enforces S256.', 'Pass pkceMethod: "S256" and reject plain/missing challenges.');
  }

  const high = findings.filter((f) => f.severity === 'high').length;
  const medium = findings.filter((f) => f.severity === 'medium').length;
  const low = findings.filter((f) => f.severity === 'low').length;
  const score = Math.max(0, 100 - high * 25 - medium * 10 - low * 5);
  const verdict = high === 0 && score >= 80 ? 'PASS' : 'FAIL';

  // Additive remote URL advisory checks (parity with diagnoseMcpClientConfig / mcp-client-config-doctor 4f563c6)
  const advisoryChecks = [
    {
      id: 'TRAILING_SLASH_REMOTE_URL',
      title: 'Trailing-slash remote MCP URL',
      status: trailingSlashHits.length > 0 ? 'WARN' : 'PASS',
      severity: 'medium',
      count: trailingSlashHits.length,
      detail: trailingSlashHits.length > 0
        ? trailingSlashHits.map((h) => `${h.field}: ${h.url} -> ${h.canonicalUrl}`).join('; ')
        : 'No trailing-slash remote MCP URLs detected.',
      remediation: trailingSlashHits.length > 0
        ? 'Strip trailing slashes from remote MCP paths (e.g. /mcp/ -> /mcp) to avoid 307 HTTP downgrade redirects and duplicate sessions (observed in 26/36 = 72.2% of live servers).'
        : null,
      findings: trailingSlashHits
    },
    {
      id: 'NON_LOOPBACK_HTTP_REMOTE_URL',
      title: 'Non-loopback plaintext http:// remote MCP URL',
      status: nonLoopbackHttpHits.length > 0 ? 'FAIL' : 'PASS',
      severity: 'high',
      count: nonLoopbackHttpHits.length,
      allowedLoopback: allowedLoopbackHttp,
      detail: nonLoopbackHttpHits.length > 0
        ? nonLoopbackHttpHits.map((h) => `${h.field}: ${h.url}`).join('; ')
        : (allowedLoopbackHttp.length > 0
          ? `No non-loopback plaintext http:// URLs detected (${allowedLoopbackHttp.length} loopback URL(s) allowed).`
          : 'No non-loopback plaintext http:// remote MCP URLs detected.'),
      remediation: nonLoopbackHttpHits.length > 0
        ? 'Upgrade non-loopback remote MCP endpoints to https://. Only loopback hosts (localhost, 127.0.0.1, [::1], *.localhost) are allowed over plaintext http://.'
        : null,
      findings: nonLoopbackHttpHits
    },
    {
      id: 'SSRF_PRIVATE_REMOTE_URL',
      title: 'Private / IMDS / CGNAT / NAT64 RFC 9728 URL (SSRF risk)',
      status: privateSsrfRemoteHits.length > 0 ? 'FAIL' : 'PASS',
      severity: 'high',
      count: privateSsrfRemoteHits.length,
      detail: privateSsrfRemoteHits.length > 0
        ? privateSsrfRemoteHits.map((h) => `${h.field}: ${h.url} (${h.reason})`).join('; ')
        : 'No private, IMDS, CGNAT, NAT64, or reserved non-loopback RFC 9728 URLs detected.',
      remediation: privateSsrfRemoteHits.length > 0
        ? 'Replace private/IMDS/CGNAT/NAT64/ULA/link-local RFC 9728 URLs (RFC 1918, 169.254.0.0/16, metadata.google.internal/metadata.goog/instance-data, CGNAT 100.64.0.0/10, IPv4-mapped IPv6 ::ffff:0:0/96, NAT64 64:ff9b::/96, ULA fc00::/7, link-local fe80::/10, 0.0.0.0/8, ::) with public HTTPS endpoints or explicit local dev loopback hosts.'
        : null,
      findings: privateSsrfRemoteHits
    }
  ];
  const warnings = advisoryChecks.filter((c) => c.status !== 'PASS');

  return {
    endpointUrl: canonicalResource,
    expectedMetadataUrl,
    pkceMethod: normalizedPkce || 'unspecified',
    score,
    verdict,
    counts: { high, medium, low, total: findings.length },
    advisoryChecks,
    warnings,
    findings,
    canonicalMetadata: {
      resource: canonicalResource || `${origin}/mcp`,
      authorization_servers: [origin],
      scopes_supported: ['mcp:read'],
      bearer_methods_supported: ['header']
    },
    canonicalWwwAuthenticate,
    pkceToolUrl: 'https://yibai2175-ai.github.io/tools/oauth21-pkce-s256-generator/',
    probeCliRepo: 'https://github.com/yibai2175-ai/mcp-rfc9728-probe'
  };
}

function convertPromptToSkillMd({ assistantName, promptText, sourceType, mcpUrl, scopes }) {
  let effectiveName = assistantName;
  let bodyText = promptText;
  const trimmed = promptText.trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      const gizmo = parsed.gizmo && typeof parsed.gizmo === 'object' ? parsed.gizmo : null;
      const extractedName = gizmo?.display?.name || parsed.name || parsed.title;
      const extractedPrompt = gizmo?.instructions || parsed.instructions || parsed.system_prompt || parsed.prompt;
      if (typeof extractedPrompt === 'string' && extractedPrompt.trim()) {
        bodyText = extractedPrompt;
        if (!effectiveName && typeof extractedName === 'string' && extractedName.trim()) {
          effectiveName = extractedName.trim().slice(0, 120);
        }
      }
    } catch {
      // Fall back to raw text handling
    }
  }

  const slug = String(effectiveName || 'migrated-assistant')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'migrated-assistant';

  const normalizedScopes = Array.isArray(scopes) && scopes.length > 0
    ? [...new Set(scopes.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 10))]
    : ['mcp:read'];

  let cleanMcpUrl = 'https://example-mcp.workers.dev/mcp';
  if (typeof mcpUrl === 'string' && mcpUrl.trim()) {
    const rawUrl = mcpUrl.trim().slice(0, 300).replace(/\/+$/, '');
    cleanMcpUrl = rawUrl.endsWith('/mcp') ? rawUrl : `${rawUrl}/mcp`;
  }

  const findings = [];
  const recordFinding = (ruleId, severity, action, match, replacement) => {
    findings.push({
      ruleId,
      severity,
      action,
      match: ruleId === 'static_secret_token' ? `[redacted len=${match.length}]` : match.slice(0, 120),
      replacement
    });
  };

  let sanitized = bodyText;
  const rules = [
    {
      ruleId: 'static_secret_token',
      severity: 'high',
      action: 'REDACTED',
      regex: /\b(?:sk_live_[A-Za-z0-9]{10,}|sk_test_[A-Za-z0-9]{10,}|sk-[A-Za-z0-9_-]{16,}|AIza[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16})\b/g,
      replacement: '[REDACTED_STATIC_SECRET]'
    },
    {
      ruleId: 'static_secret_token',
      severity: 'high',
      action: 'REDACTED',
      regex: /(Bearer\s+)[A-Za-z0-9._~+/=-]{20,}/gi,
      replacement: '$1[REDACTED_STATIC_SECRET]'
    },
    {
      ruleId: 'code_interpreter',
      severity: 'medium',
      action: 'REPLACED',
      regex: /\bcode_interpreter\b/g,
      replacement: 'mcp_sandbox_exec'
    },
    {
      ruleId: 'dalle',
      severity: 'medium',
      action: 'REPLACED',
      regex: /\b(?:dall-e-3|DALL-E|dalle)\b/g,
      replacement: 'mcp_image_generate'
    },
    {
      ruleId: 'browse_web',
      severity: 'medium',
      action: 'REPLACED',
      regex: /\b(?:web_browsing|web_search_tool|browse_web)\b/g,
      replacement: 'mcp_web_fetch'
    },
    {
      ruleId: 'file_search',
      severity: 'medium',
      action: 'REPLACED',
      regex: /\b(?:vector_store_id|file_search|my_files)\b/g,
      replacement: 'mcp_knowledge_search'
    },
    {
      ruleId: 'chatgpt_url',
      severity: 'medium',
      action: 'STRIPPED',
      regex: /https?:\/\/(?:chatgpt|chat\.openai)\.com\/g\/[A-Za-z0-9._~:/?#[\]@!$&'()*+,;=-]+/gi,
      replacement: '[removed retired Custom GPT URL]'
    },
    {
      ruleId: 'gemini_url',
      severity: 'medium',
      action: 'STRIPPED',
      regex: /https?:\/\/gemini\.google\.com\/gem[s]?\/[A-Za-z0-9._~:/?#[\]@!$&'()*+,;=-]+/gi,
      replacement: '[removed retired Gemini Gem URL]'
    },
    {
      ruleId: 'drive_url',
      severity: 'low',
      action: 'FLAGGED',
      regex: /https?:\/\/(?:drive|docs)\.google\.com\/[A-Za-z0-9._~:/?#[\]@!$&'()*+,;=-]+/gi,
      replacement: null
    },
    {
      ruleId: 'workspace_ext',
      severity: 'low',
      action: 'FLAGGED',
      regex: /(?:@Google Drive|Google Workspace extension|Google (?:Docs|Sheets|Slides|Gmail|Calendar))/gi,
      replacement: null
    },
    {
      ruleId: 'static_api_key',
      severity: 'medium',
      action: 'FLAGGED',
      regex: /\b(?:X-API-Key|x-api-token|GPT Actions?)\b/gi,
      replacement: null
    }
  ];

  for (const rule of rules) {
    sanitized = sanitized.replace(rule.regex, (matched, p1) => {
      recordFinding(rule.ruleId, rule.severity, rule.action, matched, rule.replacement || 'Manual MCP resource / OAuth 2.1 migration');
      if (!rule.replacement) return matched;
      if (rule.replacement.startsWith('$1') && typeof p1 === 'string') {
        return p1 + rule.replacement.slice(2);
      }
      return rule.replacement;
    });
  }

  const highCount = findings.filter((f) => f.severity === 'high').length;
  const mediumCount = findings.filter((f) => f.severity === 'medium').length;
  const lowCount = findings.filter((f) => f.severity === 'low').length;
  const portabilityScore = Math.max(0, 100 - highCount * 20 - mediumCount * 10 - lowCount * 5);

  const summary = {
    totalFindings: findings.length,
    redacted: findings.filter((f) => f.action === 'REDACTED').length,
    replaced: findings.filter((f) => f.action === 'REPLACED').length,
    stripped: findings.filter((f) => f.action === 'STRIPPED').length,
    flagged: findings.filter((f) => f.action === 'FLAGGED').length,
    portabilityScore
  };

  const yamlName = JSON.stringify(effectiveName);
  const yamlDesc = JSON.stringify(`Portable MCP skill migrated from ${sourceType} (${normalizedScopes.join(', ')})`);
  const auditLines = findings.length > 0
    ? findings.slice(0, 20).map((f) => `- [${f.action}] \`${f.ruleId}\` (${f.severity}) -> \`${f.replacement}\``).join('\n')
    : '- [CLEAN] No vendor-locked tokens, retired URLs, or static secrets detected.';

  const skillMd = `---\nname: ${slug}\ntitle: ${yamlName}\ndescription: ${yamlDesc}\nsource_type: ${sourceType}\nmcp_endpoint: ${JSON.stringify(cleanMcpUrl)}\noauth_scopes:\n${normalizedScopes.map((s) => `  - ${JSON.stringify(s)}`).join('\n')}\nportability_score: ${portabilityScore}\n---\n\n# ${effectiveName}\n\n${sanitized.trim()}\n\n## MCP & OAuth 2.1 Migration Notes\n\n- Configure client transports against Streamable HTTP endpoint: \`${cleanMcpUrl}\`\n- Protect upstream static API keys server-side behind OAuth 2.1 (PKCE S256) + RFC 9728 metadata.\n\n### Vendor-Lock Audit (${findings.length} findings · Score ${portabilityScore}/100)\n\n${auditLines}\n`;

  const mcpJson = {
    mcpServers: {
      [slug]: {
        type: 'http',
        url: cleanMcpUrl,
        auth: {
          type: 'oauth2.1',
          pkce: 'S256',
          rfc9728: true,
          scopes: normalizedScopes
        }
      }
    }
  };

  // Additive non-scoring advisory checks (never alter summary, portabilityScore, findings, skillMd, or mcpJson)
  const ssrfSurfaces = [];
  const ssrfSeenSurfaceUrls = new Set();
  const pushSsrfSurface = (surface, rawUrl) => {
    if (typeof rawUrl !== 'string') return;
    const u = rawUrl.trim();
    if (!u) return;
    const key = `${surface}|${u}`;
    if (ssrfSeenSurfaceUrls.has(key)) return;
    ssrfSeenSurfaceUrls.add(key);
    ssrfSurfaces.push({ surface, url: u });
  };

  if (typeof mcpUrl === 'string' && mcpUrl.trim()) {
    const rawMcpUrl = mcpUrl.trim().slice(0, 300);
    const mcpCandidates = extractSsrfCandidatesFromText(rawMcpUrl, { structured: true });
    if (mcpCandidates.length > 0) {
      for (const cand of mcpCandidates) {
        const normalizedUrl = (/^(?:https?|wss?):\/\//i.test(cand.url) || cand.url.startsWith('//'))
          ? cand.url
          : `http://${cand.url}`;
        pushSsrfSurface('mcpUrl', normalizedUrl);
      }
    } else {
      pushSsrfSurface('mcpUrl', rawMcpUrl);
    }
  }

  const promptTextsToScan = bodyText && bodyText !== promptText
    ? [bodyText, promptText]
    : [promptText];
  const seenPromptCands = new Set();
  for (const textBlock of promptTextsToScan) {
    const candidates = extractSsrfCandidatesFromText(textBlock, { structured: false });
    for (const cand of candidates) {
      const normalizedUrl = (/^(?:https?|wss?):\/\//i.test(cand.url) || cand.url.startsWith('//'))
        ? cand.url
        : `http://${cand.url}`;
      if (seenPromptCands.has(normalizedUrl)) continue;
      seenPromptCands.add(normalizedUrl);
      pushSsrfSurface('promptText', normalizedUrl);
    }
  }

  const ssrfMetadataCheck = evaluateSsrfMetadataTargetAdvisory({ extraSurfaces: ssrfSurfaces });
  const advisoryChecks = [ssrfMetadataCheck];
  const advisoryWarnings = advisoryChecks.filter((c) => c.status === 'FAIL');
  const advisorySummary = {
    total: advisoryChecks.length,
    passed: advisoryChecks.filter((c) => c.status === 'PASS').length,
    failed: advisoryChecks.filter((c) => c.status === 'FAIL').length,
    skipped: advisoryChecks.filter((c) => c.status === 'SKIP').length,
    warnings: advisoryWarnings.length,
    ssrfStatus: ssrfMetadataCheck.status,
    inspectedCount: ssrfMetadataCheck.evidence.inspectedCount,
    blockedCount: ssrfMetadataCheck.findings.length
  };

  return {
    assistantName: effectiveName,
    slug,
    sourceType,
    mcpUrl: cleanMcpUrl,
    scopes: normalizedScopes,
    summary,
    findings,
    advisoryChecks,
    advisorySummary,
    advisoryWarnings,
    skillMd,
    mcpJson,
    cliRepo: 'https://github.com/yibai2175-ai/custom-gpt-to-skill-md',
    browserToolUrl: 'https://yibai2175-ai.github.io/tools/skill-md-converter/'
  };
}

function handlePublicMcpRpc(rpc, baseUrl) {
  if (!rpc || typeof rpc !== 'object' || rpc.jsonrpc !== '2.0') {
    return {
      isNotification: false,
      payload: { jsonrpc: '2.0', id: rpc?.id ?? null, error: { code: -32600, message: 'Invalid JSON-RPC 2.0 Request' } }
    };
  }
  const hasId = Object.prototype.hasOwnProperty.call(rpc, 'id') && rpc.id !== undefined;
  const method = String(rpc.method || '');
  if (!hasId || method.startsWith('notifications/')) {
    return { isNotification: true, payload: null };
  }
  const rpcId = rpc.id;
  const params = rpc.params && typeof rpc.params === 'object' ? rpc.params : {};

  if (method === 'initialize') {
    const reqVer = String(params.protocolVersion || '');
    const negotiated = PUBLIC_MCP_SUPPORTED_VERSIONS.has(reqVer) ? reqVer : '2025-06-18';
    return {
      isNotification: false,
      payload: {
        jsonrpc: '2.0',
        id: rpcId,
        result: {
          protocolVersion: negotiated,
          capabilities: { tools: { listChanged: false } },
          serverInfo: {
            name: 'io.github.yibai2175-ai/actionbridge-mcp',
            title: 'ActionBridge & SymReferee MCP',
            version: '2.2.0'
          },
          instructions: 'ActionBridge & SymReferee MCP exposes 22 deterministic read-only tools across 2 domains (offline, zero storage). Domain 1 — ActionBridge MCP Migration, OAuth 2.1 & Security (18 tools): Migration (diagnose_openapi_mcp_migration, generate_mcp_migration_plan, convert_gpt_prompt_to_skill_md); RFC 9728/JWT/Headers (audit_rfc9728_config, generate_rfc9728_prm_bundle, inspect_mcp_jwt_pkce, audit_mcp_http_headers); Security/Schemas (audit_mcp_tool_security, scan_mcp_tool_poisoning, audit_mcp_token_budget, diff_mcp_tool_schemas); Transport/Configs (diagnose_mcp_client_config, convert_mcp_stdio_to_http, analyze_mcp_sse_migration, simulate_mcp_transport_error); Auth/Readiness (design_mcp_oauth_scopes, advise_mcp_client_registration, score_mcp_readiness). Domain 2 — SymReferee Academic Manuscript Suite (4 companion tools): audit_physics_latex, autofix_physics_latex, audit_si_units_latex, audit_bibtex_citations. Every tool includes explicit Use when: and Not for: boundaries.'
        }
      }
    };
  }

  if (method === 'ping') {
    return { isNotification: false, payload: { jsonrpc: '2.0', id: rpcId, result: {} } };
  }

  if (method === 'tools/list') {
    return {
      isNotification: false,
      payload: { jsonrpc: '2.0', id: rpcId, result: { tools: PUBLIC_MCP_TOOLS } }
    };
  }

  if (method === 'tools/call') {
    const name = String(params.name || '');
    const args = params.arguments && typeof params.arguments === 'object' ? params.arguments : {};
    try {
      let out;
      if (name === 'diagnose_openapi_mcp_migration') {
        const openapiRaw = String(args.openapiSpec || '');
        if (!openapiRaw.trim()) {
          throw new Error('openapiSpec is required.');
        }
        if (openapiRaw.length > 60000) {
          throw new Error('openapiSpec exceeds maximum length of 60000 characters.');
        }
        const diag = diagnoseMigration({
          title: String(args.title || 'Migrated Assistant').slice(0, 120),
          sourceType: ALLOWED_SOURCE_TYPES.has(String(args.sourceType || '')) ? String(args.sourceType) : 'openapi_spec',
          legacyLink: String(args.legacyLink || '').slice(0, 500),
          systemPrompt: String(args.systemPrompt || '').slice(0, 20000),
          openapiRaw
        });
        const ssrfAdvisory = evaluateOpenApiSsrfAdvisory({
          openapiRaw,
          legacyLink: String(args.legacyLink || '').slice(0, 2048)
        });
        out = { ...diag, ...ssrfAdvisory, workbenchUrl: baseUrl, storeUrl: 'https://yibai4.gumroad.com' };
      } else if (name === 'audit_physics_latex') {
        const latexText = String(args.latexText || '');
        if (!latexText.trim()) throw new Error('latexText is required.');
        if (latexText.length > 60000) throw new Error('latexText exceeds maximum length of 60000 characters.');
        const res = auditPhysicsLatex({
          title: String(args.title || 'Physics Manuscript').slice(0, 120),
          latexText
        });
        out = { ...res, workbenchUrl: `${baseUrl}/lab`, storeUrl: 'https://yibai4.gumroad.com' };
      } else if (name === 'autofix_physics_latex') {
        const latexText = String(args.latexText || '');
        if (!latexText.trim()) throw new Error('latexText is required.');
        if (latexText.length > 60000) throw new Error('latexText exceeds maximum length of 60000 characters.');
        const res = autoFixPhysicsLatex({
          title: String(args.title || 'Physics Manuscript').slice(0, 120),
          latexText
        });
        out = { ...res, workbenchUrl: `${baseUrl}/lab`, storeUrl: 'https://yibai4.gumroad.com' };
      } else if (name === 'convert_gpt_prompt_to_skill_md') {
        const assistantName = String(args.assistantName || '').trim().slice(0, 120);
        const promptText = String(args.promptText || '');
        if (!assistantName) throw new Error('assistantName is required.');
        if (!promptText.trim()) throw new Error('promptText is required.');
        if (promptText.length > 20000) throw new Error('promptText exceeds maximum length of 20000 characters.');
        const sourceType = ALLOWED_SOURCE_TYPES.has(String(args.sourceType || '')) ? String(args.sourceType) : 'custom_gpt';
        const res = convertPromptToSkillMd({
          assistantName,
          promptText,
          sourceType,
          mcpUrl: args.mcpUrl,
          scopes: args.scopes
        });
        out = { ...res, workbenchUrl: baseUrl, storeUrl: 'https://yibai4.gumroad.com' };
      } else if (name === 'audit_rfc9728_config') {
        const endpointUrl = String(args.endpointUrl || '').trim().slice(0, 500);
        if (!endpointUrl) throw new Error('endpointUrl is required.');
        const protectedResourceJson = String(args.protectedResourceJson || '');
        if (protectedResourceJson.length > 20000) throw new Error('protectedResourceJson exceeds maximum length of 20000 characters.');
        const res = auditRfc9728Config({
          endpointUrl,
          protectedResourceJson,
          wwwAuthenticateHeader: String(args.wwwAuthenticateHeader || '').slice(0, 1000),
          pkceMethod: String(args.pkceMethod || '')
        });
        out = { ...res, workbenchUrl: baseUrl, storeUrl: 'https://yibai4.gumroad.com' };
      } else if (name === 'audit_mcp_tool_security') {
        const toolsJson = String(args.toolsJson || '');
        const mcpConfigJson = String(args.mcpConfigJson || '');
        if (toolsJson.length > 40000) throw new Error('toolsJson exceeds maximum length of 40000 characters.');
        if (mcpConfigJson.length > 20000) throw new Error('mcpConfigJson exceeds maximum length of 20000 characters.');
        const res = auditMcpToolSecurity({ toolsJson, mcpConfigJson });
        out = { ...res, workbenchUrl: baseUrl, storeUrl: 'https://yibai4.gumroad.com' };
      } else if (name === 'audit_mcp_token_budget') {
        const toolsJson = String(args.toolsJson || '');
        const mcpConfigJson = String(args.mcpConfigJson || '');
        if (toolsJson.length > 60000) throw new Error('toolsJson exceeds maximum length of 60000 characters.');
        if (mcpConfigJson.length > 40000) throw new Error('mcpConfigJson exceeds maximum length of 40000 characters.');
        const res = auditMcpTokenBudget({ toolsJson, mcpConfigJson, contextWindow: args.contextWindow });
        out = { ...res, workbenchUrl: baseUrl, storeUrl: 'https://yibai4.gumroad.com' };
      } else if (name === 'diagnose_mcp_client_config') {
        const mcpConfigJson = String(args.mcpConfigJson || '');
        if (mcpConfigJson.length > 40000) throw new Error('mcpConfigJson exceeds maximum length of 40000 characters.');
        const res = diagnoseMcpClientConfig({ mcpConfigJson, clientType: args.clientType });
        out = { ...res, workbenchUrl: baseUrl, storeUrl: 'https://yibai4.gumroad.com' };
      } else if (name === 'audit_si_units_latex') {
        const latexSource = String(args.latexSource || '');
        if (latexSource.length > 40000) throw new Error('latexSource exceeds maximum length of 40000 characters.');
        const res = auditSiUnitsLatex({ latexSource, style: args.style });
        out = { ...res, workbenchUrl: baseUrl, storeUrl: 'https://yibai4.gumroad.com' };
      } else if (name === 'diff_mcp_tool_schemas') {
        const res = diffMcpToolSchemas({ before_tools: args.before_tools, after_tools: args.after_tools });
        out = { ...res, workbenchUrl: baseUrl, storeUrl: 'https://yibai4.gumroad.com' };
      } else if (name === 'audit_bibtex_citations') {
        const bibtex = String(args.bibtex || '');
        const tex = args.tex !== undefined ? String(args.tex) : undefined;
        if (bibtex.length > 100000) throw new Error('bibtex exceeds maximum length of 100000 characters.');
        if (tex && tex.length > 100000) throw new Error('tex exceeds maximum length of 100000 characters.');
        const res = auditBibtexCitations({ bibtex, tex });
        out = { ...res, workbenchUrl: `${baseUrl}/lab`, storeUrl: 'https://yibai4.gumroad.com' };
      } else if (name === 'audit_mcp_http_headers') {
        const res = auditMcpHttpHeaders({
          raw_headers: args.raw_headers,
          prm_json: args.prm_json,
          targetUrl: typeof args.targetUrl === 'string' ? args.targetUrl.slice(0, 2048) : undefined,
          target_url: typeof args.target_url === 'string' ? args.target_url.slice(0, 2048) : undefined,
          origin: typeof args.origin === 'string' ? args.origin.slice(0, 512) : undefined,
          originStatus: args.originStatus,
          origin_status: args.origin_status,
          noOriginStatus: args.noOriginStatus,
          no_origin_status: args.no_origin_status
        });
        out = { ...res, workbenchUrl: `${baseUrl}/playground?tab=headers`, storeUrl: 'https://yibai4.gumroad.com' };
      } else if (name === 'scan_mcp_tool_poisoning') {
        const res = scanMcpToolPoisoning({
          tools_list_json: args.tools_list_json
        });
        out = { ...res, workbenchUrl: `${baseUrl}/playground`, storeUrl: 'https://yibai4.gumroad.com' };
      } else if (name === 'generate_rfc9728_prm_bundle') {
        const res = generateRfc9728PrmBundle({
          resource_url: args.resource_url,
          issuer_url: args.issuer_url,
          idp_preset: args.idp_preset,
          scopes: args.scopes,
          stack: args.stack
        });
        out = { ...res, workbenchUrl: `${baseUrl}/playground`, storeUrl: 'https://yibai4.gumroad.com' };
      } else if (name === 'inspect_mcp_jwt_pkce') {
        const res = inspectMcpJwtPkce({
          token: args.token,
          expected_resource: args.expected_resource,
          expected_issuer: args.expected_issuer,
          required_scope: args.required_scope,
          code_verifier: args.code_verifier,
          expected_code_challenge: args.expected_code_challenge,
          now_epoch: args.now_epoch
        });
        out = { ...res, workbenchUrl: `${baseUrl}/playground`, storeUrl: 'https://yibai4.gumroad.com' };
      } else if (name === 'convert_mcp_stdio_to_http') {
        const res = convertMcpStdioToHttp({
          config_json: args.config_json,
          target_url: args.target_url,
          idp_preset: args.idp_preset,
          server_stack: args.server_stack,
          issuer_url: args.issuer_url
        });
        out = { ...res, workbenchUrl: `${baseUrl}/playground`, storeUrl: 'https://yibai4.gumroad.com' };
      } else if (name === 'simulate_mcp_transport_error') {
        const res = simulateMcpTransportError({
          scenario: args.scenario,
          http_status: args.http_status,
          headers: args.headers,
          body: args.body,
          stack: args.stack,
          targetUrl: typeof args.targetUrl === 'string' ? args.targetUrl.slice(0, 2048) : undefined,
          target_url: typeof args.target_url === 'string' ? args.target_url.slice(0, 2048) : undefined,
          origin: typeof args.origin === 'string' ? args.origin.slice(0, 512) : undefined,
          originStatus: args.originStatus,
          origin_status: args.origin_status,
          noOriginStatus: args.noOriginStatus,
          no_origin_status: args.no_origin_status
        });
        out = { ...res, workbenchUrl: `${baseUrl}/playground`, storeUrl: 'https://yibai4.gumroad.com' };
      } else if (name === 'analyze_mcp_sse_migration') {
        const res = analyzeMcpSseMigration({
          preset: args.preset,
          sse_path: args.sse_path,
          messages_path: args.messages_path,
          has_session_header: args.has_session_header,
          has_protocol_version: args.has_protocol_version,
          has_delete_session: args.has_delete_session,
          has_oauth_prm: args.has_oauth_prm,
          stack: args.stack,
          endpoint_url: args.endpoint_url,
          resource_url: args.resource_url,
          issuer_url: args.issuer_url
        });
        out = { ...res, workbenchUrl: `${baseUrl}/playground`, storeUrl: 'https://yibai4.gumroad.com' };
      } else if (name === 'design_mcp_oauth_scopes') {
        const res = designMcpOauthScopes({
          preset: args.preset,
          tools: args.tools,
          resource_url: args.resource_url,
          stack: args.stack,
          authorization_server: args.authorization_server
        });
        out = { ...res, workbenchUrl: `${baseUrl}/playground`, storeUrl: 'https://yibai4.gumroad.com' };
      } else if (name === 'advise_mcp_client_registration') {
        const res = adviseMcpClientRegistration({
          preset: args.preset,
          mode: args.mode,
          redirect_uris: args.redirect_uris,
          rate_limit_enabled: args.rate_limit_enabled,
          pkce_s256: args.pkce_s256,
          token_endpoint_auth_method: args.token_endpoint_auth_method,
          cimd_client_id_url: args.cimd_client_id_url,
          stack: args.stack
        });
        out = { ...res, workbenchUrl: `${baseUrl}/playground`, storeUrl: 'https://yibai4.gumroad.com' };
      } else if (name === 'score_mcp_readiness') {
        const res = scoreMcpReadiness({
          preset: args.preset,
          dimensions: args.dimensions,
          httpsDowngradeRedirect: args.httpsDowngradeRedirect,
          https_downgrade_redirect: args.https_downgrade_redirect,
          browserOriginBlocked: args.browserOriginBlocked,
          browser_origin_blocked: args.browser_origin_blocked,
          buriedNormativeConstraints: args.buriedNormativeConstraints,
          buried_normative_constraints: args.buried_normative_constraints,
          ssrfMetadataTarget: args.ssrfMetadataTarget,
          ssrf_metadata_target: args.ssrf_metadata_target
        });
        out = { ...res, workbenchUrl: `${baseUrl}/playground`, storeUrl: 'https://yibai4.gumroad.com' };
      } else if (name === 'generate_mcp_migration_plan') {
        const assistantName = String(args.assistantName || '').trim().slice(0, 120);
        if (!assistantName) throw new Error('assistantName is required.');
        const sourceType = ALLOWED_SOURCE_TYPES.has(String(args.sourceType || '')) ? String(args.sourceType) : 'custom_gpt';
        const authMode = ['static_api_key', 'bearer_token', 'oauth2', 'none'].includes(String(args.authMode || ''))
          ? String(args.authMode)
          : 'static_api_key';
        const rawCount = Number.isFinite(Number(args.toolCount)) ? Math.round(Number(args.toolCount)) : 4;
        const toolCount = Math.max(1, Math.min(50, rawCount));
        const targetRuntime = ['cloudflare_worker', 'node22', 'both'].includes(String(args.targetRuntime || ''))
          ? String(args.targetRuntime)
          : 'both';
        const needsOAuthWrap = authMode === 'static_api_key' || authMode === 'bearer_token';
        const estimatedDiyHours = Math.round((needsOAuthWrap ? 10 : 5) + toolCount * 1.25);
        const ssrfAdvisory = evaluateMigrationPlanSsrfAdvisory(args);
        out = {
          assistantName,
          sourceType,
          authMode,
          toolCount,
          targetRuntime,
          estimatedDiyHours,
          rfc9728Checklist: [
            'Serve GET /.well-known/oauth-protected-resource returning resource, authorization_servers, and scopes_supported.',
            'Return HTTP 401 with WWW-Authenticate: Bearer resource_metadata="<origin>/.well-known/oauth-protected-resource" on unauthenticated POST /mcp requests.',
            'Enforce OAuth 2.1 Authorization Code + PKCE S256 (reject plain challenges and replay codes).',
            'Keep upstream static API keys strictly in server environment secrets; never expose them in client configs.',
            'Validate all upstream URLs with HTTPS + SSRF blocking and emit readOnlyHint/destructiveHint MCP annotations.'
          ],
          steps: [
            { phase: 1, title: 'Audit & Flatten OpenAPI 3.x', detail: `Run the 9-check diagnostic on ${assistantName} (${toolCount} ops) to resolve $ref/allOf schemas and flag retired host links.` },
            { phase: 2, title: 'Export Portable SKILL.md & Tool Manifests', detail: 'Convert vendor-locked instructions into portable SKILL.md plus .mcp.json configs for Claude Desktop, Cursor, and ChatGPT Connectors.' },
            { phase: 3, title: `Scaffold ${targetRuntime === 'both' ? 'Cloudflare Worker + Node 22' : targetRuntime} Server`, detail: 'Deploy Streamable HTTP /mcp with RFC 9728 discovery metadata and PKCE S256 token verification.' },
            { phase: 4, title: 'Verify Client Handshake & Cut Over', detail: 'Run initialize -> tools/list -> read-only tools/call smoke checks, then replace retired share links with your live /mcp endpoint or BYOK portal.' }
          ],
          optionsComparison: [
            {
              tier: 'DIY (Free MIT)',
              price: '$0',
              effort: `~${estimatedDiyHours}h engineering`,
              includes: 'ActionBridge 9-check CLI linter + mcp-oauth21-starter + custom-gpt-to-skill-md + openapi-to-mcp-ts + mcp-security-audit + mcp-token-budget-guard.',
              url: 'https://github.com/yibai2175-ai/mcp-oauth21-starter'
            },
            {
              tier: 'Pack 06 v6.0 (22 Production Templates)',
              price: '$19 w/ MCP19 (reg. $29)',
              effort: '~1-2h customization',
              includes: 'Stripe, Notion, GitHub, Shopify, Postgres, Slack, Linear, HubSpot, Airtable, Jira, Zendesk, Supabase, Google Calendar, Salesforce, Discord, Sentry, AWS S3, Cloudflare Workers/KV, BigQuery, Gmail Read-Only Triage, mcp-schema-diff CI Guard & BibTeX Citation Auditor MCP servers (66 tools, 22/22 self-tests).',
              url: 'https://yibai4.gumroad.com/l/wzhtph'
            },
            {
              tier: '48h Done-For-You Migration Sprint',
              price: '$149 fixed',
              effort: '0h internal build',
              includes: `End-to-end migration of ${assistantName} into OAuth 2.1 Remote MCP + SKILL.md + RFC 9728 verification + BYOK portal.`,
              url: 'https://yibai4.gumroad.com/l/tzjabr'
            }
          ],
          ...ssrfAdvisory,
          workbenchUrl: baseUrl,
          guideUrl: 'https://yibai2175-ai.github.io/rfc-9728-oauth-mcp-guide/'
        };
      } else {
        return {
          isNotification: false,
          payload: {
            jsonrpc: '2.0',
            id: rpcId,
            error: { code: -32602, message: `Unknown tool: ${name}` }
          }
        };
      }
      return {
        isNotification: false,
        payload: {
          jsonrpc: '2.0',
          id: rpcId,
          result: {
            content: [{ type: 'text', text: JSON.stringify(out, null, 2) }],
            isError: false
          }
        }
      };
    } catch (err) {
      return {
        isNotification: false,
        payload: {
          jsonrpc: '2.0',
          id: rpcId,
          result: {
            content: [{ type: 'text', text: err?.message || 'Tool execution error' }],
            isError: true
          }
        }
      };
    }
  }

  return {
    isNotification: false,
    payload: { jsonrpc: '2.0', id: rpcId, error: { code: -32601, message: `Method not found: ${method}` } }
  };
}

// Enforce canonical no-trailing-slash /mcp URI (RFC 9728 exact resource matching).
// Express defaults to strict routing = false and otherwise serves HTTP 200 on /mcp/.
app.use((req, res, next) => {
  const rawUrl = String(req.originalUrl || req.url || '');
  const qIdx = rawUrl.indexOf('?');
  const rawPath = qIdx === -1 ? rawUrl : rawUrl.slice(0, qIdx);
  if (/^\/mcp\/+$/i.test(rawPath)) {
    const query = qIdx === -1 ? '' : rawUrl.slice(qIdx);
    const target = `/mcp${query}`;
    res.setHeader('Location', target);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Expose-Headers', 'Mcp-Session-Id, WWW-Authenticate, MCP-Protocol-Version');
    return res.status(308).json({
      error: 'Non-canonical trailing slash on MCP endpoint.',
      canonical: target
    });
  }
  return next();
});

app.all('/mcp', (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept, Authorization, Mcp-Session-Id, MCP-Protocol-Version, Last-Event-ID');
  res.setHeader('Access-Control-Expose-Headers', 'Mcp-Session-Id, WWW-Authenticate, MCP-Protocol-Version');

  if (req.method === 'OPTIONS' || req.method === 'DELETE') {
    return res.status(204).end();
  }
  if (req.method === 'GET') {
    if (String(req.headers.accept || '').includes('text/event-stream')) {
      return res.status(405).json({ error: 'Standalone GET SSE stream not offered; use POST JSON-RPC.' });
    }
    return res.json({
      name: 'io.github.yibai2175-ai/actionbridge-mcp',
      title: 'ActionBridge & SymReferee MCP',
      version: '2.2.0',
      transport: 'streamable-http',
      endpoint: `${getBaseUrl(req)}/mcp`,
      tools: PUBLIC_MCP_TOOLS.map((t) => t.name),
      workbench: getBaseUrl(req),
      lab: `${getBaseUrl(req)}/lab`,
      store: 'https://yibai4.gumroad.com'
    });
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const baseUrl = getBaseUrl(req);
  if (Array.isArray(req.body)) {
    const replies = [];
    for (const item of req.body.slice(0, 20)) {
      const r = handlePublicMcpRpc(item, baseUrl);
      if (!r.isNotification && r.payload) replies.push(r.payload);
    }
    if (replies.length === 0) return res.status(202).end();
    return res.json(replies);
  }

  const result = handlePublicMcpRpc(req.body, baseUrl);
  if (result.isNotification) return res.status(202).end();
  return res.json(result.payload);
});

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
          redirect: 'manual',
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

// Gumroad Sale / Refund / Cancellation Ping Webhook
app.post('/api/gumroad/ping/:webhookKey', async (req, res) => {
  const expectedKey = String(process.env.GUMROAD_WEBHOOK_KEY || '');
  const providedKey = String(req.params.webhookKey || '');
  if (!expectedKey || !safeEqualStr(providedKey, expectedKey)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const body = req.body || {};
  const expectedSellerId = String(process.env.GUMROAD_SELLER_ID || DEFAULT_GUMROAD_SELLER_ID);
  if (!safeEqualStr(String(body.seller_id || ''), expectedSellerId)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const saleId = String(body.sale_id || '').trim();
  if (!saleId || !isValidDocId(saleId)) {
    return res.status(400).json({ error: 'Valid sale_id is required.' });
  }

  const productId = String(body.product_id || '').trim().slice(0, 128);
  const matchedProduct = findGumroadProductById(productId);
  const emailLower = String(body.email || body.purchaser_email || '').trim().toLowerCase().slice(0, 160);
  const licenseKey = String(body.license_key || '').trim();
  const price = String(body.price ?? '').trim().slice(0, 64);
  const rawVariants = body.variants;
  const variants = typeof rawVariants === 'string'
    ? rawVariants.trim().slice(0, 1000)
    : (rawVariants && typeof rawVariants === 'object' ? JSON.stringify(rawVariants).slice(0, 1000) : '');

  const refunded = isTruthyFlag(body.refunded);
  const subEnded = String(body.subscription_ended_at || body.subscription_cancelled_at || '').trim();
  const hasSubEnded = Boolean(subEnded && !['false', 'null', '0', 'undefined'].includes(subEnded.toLowerCase()));
  const cancelled = isTruthyFlag(body.cancelled) || hasSubEnded;
  const disputed = isTruthyFlag(body.disputed);
  const chargebacked = isTruthyFlag(body.chargebacked);
  const active = !(refunded || cancelled || disputed || chargebacked);

  try {
    const saleRef = adminDb.collection('gumroad_sales').doc(saleId);
    const existingSnap = await saleRef.get();
    const now = new Date().toISOString();
    const createdAt = existingSnap.exists && existingSnap.data()?.createdAt
      ? String(existingSnap.data().createdAt)
      : now;

    const salePatch = {
      saleId,
      productId,
      productKey: matchedProduct ? matchedProduct.key : (existingSnap.data()?.productKey || 'unknown'),
      refunded,
      cancelled,
      disputed,
      chargebacked,
      active,
      createdAt,
      updatedAt: now
    };
    if (emailLower) salePatch.emailLower = emailLower;
    if (licenseKey) salePatch.licenseMask = `****-${licenseKey.slice(-6)}`;
    if (price) salePatch.price = price;
    if (variants) salePatch.variants = variants;

    await saleRef.set(salePatch, { merge: true });

    if (!active) {
      const entSnap = await adminDb
        .collection('entitlements')
        .where('saleId', '==', saleId)
        .get();
      if (!entSnap.empty) {
        const batch = adminDb.batch();
        for (const docSnap of entSnap.docs) {
          batch.update(docSnap.ref, {
            active: false
          });
        }
        await batch.commit();
      }
    }

    return res.status(200).json({ ok: true, saleId, active });
  } catch (err) {
    console.error('Gumroad ping error:', err);
    return res.status(500).json({ error: 'Failed to process Gumroad webhook.' });
  }
});

// Unified Self-Serve Order Claim Verification (Pack 01/02, Custom Animation, Pass/Pro)
app.post('/api/claim/verify', async (req, res) => {
  let decoded = null;
  if (String(req.headers.authorization || '').startsWith('Bearer ')) {
    try {
      decoded = await verifyBearerUser(req);
    } catch {
      return res.status(401).json({ error: 'Invalid authentication token.' });
    }
  }

  const body = req.body || {};
  const email = String(body.email || '').trim();
  const saleId = String(body.saleId || '').trim();
  const licenseKey = String(body.licenseKey || '').trim();

  try {
    const claim = await verifyPurchaseClaim({
      email,
      saleId,
      licenseKey,
      incrementUses: Boolean(decoded)
    });

    if (!claim.ok) {
      return res.status(claim.status || 400).json({ error: claim.error });
    }

    const product = claim.product;
    if (product.kind === 'download') {
      const token = signDownloadToken({
        saleId: claim.saleId || 'license',
        productKey: product.key,
        filename: product.file
      });
      return res.json({
        verified: true,
        kind: 'download',
        productKey: product.key,
        title: product.label,
        filename: product.file,
        saleId: claim.saleId || null,
        expiresInSeconds: 900,
        downloadUrl: `/api/claim/download?token=${encodeURIComponent(token)}`
      });
    }

    if (product.kind === 'license') {
      if (!decoded) {
        return res.json({
          verified: true,
          kind: 'license',
          productKey: product.key,
          tier: product.tier,
          title: product.label,
          maxBridges: product.maxBridges,
          saleId: claim.saleId || null,
          activated: false,
          requiresSignIn: true,
          message: 'Purchase verified! Sign in with Google to bind this license to your account and activate your endpoints.'
        });
      }

      const { entitlement, autoPublished } = await activateEntitlementForUser({
        uid: decoded.uid,
        plan: product,
        licenseKey: claim.licenseKey || '',
        saleId: claim.saleId || ''
      });

      return res.json({
        verified: true,
        kind: 'license',
        productKey: product.key,
        tier: product.tier,
        title: product.label,
        maxBridges: product.maxBridges,
        saleId: claim.saleId || null,
        activated: true,
        requiresSignIn: false,
        entitlement,
        autoPublished
      });
    }

    if (product.kind === 'custom_anim') {
      return res.json({
        verified: true,
        kind: 'custom_anim',
        productKey: product.key,
        title: product.label,
        saleId: claim.saleId || null,
        email: claim.emailLower || '',
        variants: claim.variants || ''
      });
    }

    return res.status(400).json({ error: 'Unsupported product type.' });
  } catch (err) {
    if (err && typeof err.status === 'number') {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Claim verify error:', err);
    return res.status(502).json({ error: 'Unable to verify order right now. Please retry.' });
  }
});

// Signed private_vault ZIP download endpoint
app.get('/api/claim/download', (req, res) => {
  const token = String(req.query?.token || '').trim();
  const checked = verifyDownloadToken(token);
  if (!checked.valid) {
    return res.status(403).json({ error: checked.reason || 'Forbidden' });
  }

  const safeName = path.basename(String(checked.product.file || ''));
  if (!safeName || safeName !== checked.product.file || safeName.includes('..')) {
    return res.status(403).json({ error: 'Invalid archive reference.' });
  }

  const resolvedPath = path.resolve(PRIVATE_VAULT_DIR, safeName);
  if (!resolvedPath.startsWith(PRIVATE_VAULT_DIR + path.sep)) {
    return res.status(403).json({ error: 'Forbidden path.' });
  }

  if (!fs.existsSync(resolvedPath)) {
    return res.status(404).json({ error: 'Archive not found on server.' });
  }

  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return res.download(resolvedPath, safeName, (err) => {
    if (err && !res.headersSent) {
      res.status(500).json({ error: 'Failed to stream download.' });
    }
  });
});

// Verified Custom STEM Animation Project Brief submission
app.post('/api/claim/custom-brief', async (req, res) => {
  const body = req.body || {};
  const email = String(body.email || '').trim();
  const saleId = String(body.saleId || '').trim();
  const licenseKey = String(body.licenseKey || '').trim();

  const topic = String(body.topic || '').trim();
  const notes = String(body.notes || '').trim();
  const durationTarget = String(body.durationTarget || '15s-30s').trim().slice(0, 64) || '15s-30s';
  const aspect = String(body.aspect || '16:9').trim().slice(0, 32) || '16:9';

  if (!topic || topic.length > 300) {
    return res.status(400).json({ error: 'Topic is required and must be 300 characters or fewer.' });
  }
  if (notes.length > 4000) {
    return res.status(400).json({ error: 'Notes must be 4000 characters or fewer.' });
  }

  try {
    const claim = await verifyPurchaseClaim({
      email,
      saleId,
      licenseKey,
      incrementUses: false
    });

    if (!claim.ok) {
      return res.status(claim.status || 402).json({ error: claim.error });
    }
    if (claim.product.key !== 'custom_anim' && claim.product.key !== 'mcp_migration_sprint') {
      return res.status(403).json({ error: 'This order is not for a Custom STEM Animation or Migration Sprint.' });
    }

    const contactEmail = String(body.contactEmail || claim.emailLower || email || '').trim().toLowerCase();
    if (!contactEmail || contactEmail.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
      return res.status(400).json({ error: 'A valid contact email (<= 160 characters) is required.' });
    }

    const resolvedSaleId = claim.saleId && isValidDocId(claim.saleId) ? claim.saleId : '';
    const docId = resolvedSaleId || `lic-${crypto.createHash('sha256').update(String(claim.licenseKey || contactEmail)).digest('hex').slice(0, 24)}`;
    if (!isValidDocId(docId)) {
      return res.status(400).json({ error: 'Invalid order identifier.' });
    }

    const orderRef = adminDb.collection('custom_orders').doc(docId);
    const existingSnap = await orderRef.get();
    const now = new Date().toISOString();
    const createdAt = existingSnap.exists && existingSnap.data()?.createdAt
      ? String(existingSnap.data().createdAt)
      : now;

    const orderDoc = {
      saleId: resolvedSaleId || docId,
      contactEmail,
      topic,
      durationTarget,
      aspect,
      notes,
      status: 'received',
      createdAt,
      updatedAt: now
    };
    await orderRef.set(orderDoc);

    return res.json({
      ok: true,
      orderId: docId,
      status: 'received',
      updatedAt: now
    });
  } catch (err) {
    console.error('Custom brief submit error:', err);
    return res.status(502).json({ error: 'Unable to submit custom brief right now. Please retry.' });
  }
});

app.get('/health', (_req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    ok: true,
    service: 'actionbridge-mcp',
    version: '2.2.0',
    mcp_tools: PUBLIC_MCP_TOOLS.length,
    status: 'healthy'
  });
});

// SEO discovery endpoints
app.get('/robots.txt', (_req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send([
    'User-agent: *',
    'Allow: /',
    'Allow: /showcase',
    'Allow: /lab',
    'Allow: /playground',
    'Allow: /claim',
    'Disallow: /api/',
    'Disallow: /private_vault/',
    'Sitemap: https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/sitemap.xml',
    ''
  ].join('\n'));
});

app.get('/llms.txt', (_req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send([
    '# ActionBridge Labs x Yibai Studio',
    '> ActionBridge MCP v2.2.0 — 22-tool public remote MCP server (RFC 9728, PRM bundle generator, stdio-to-Streamable-HTTP converter, transport error simulator, SSE-to-Streamable-HTTP migration analyzer, OAuth 2.1 least-privilege scope & step-up auth designer, DCR vs CIMD client registration advisor, 10-dimension production readiness scorecard, JWT/RFC 8707 & PKCE S256 inspector, HTTP header & PRM auditor, security, tool-poisoning scanner, token budget, config doctor, schema diff, SKILL.md, LaTeX, SI-unit & BibTeX auditor), 24-model 60fps STEM Lab v6.5, 18 MIT repos, 135-route EN/JP GEO Hub, and 12-SKU storefront.',
    '',
    '## Live Endpoints',
    '- Workbench: https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/',
    '- Health Check (JSON): https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/health',
    '- Glama MCP Connector: https://glama.ai/mcp/connectors/io.github.yibai2175-ai/actionbridge-mcp',
    '- Interactive Lab v6.5 (24 models, featured visual jump bar, ?model=&theme= permalink sync, 1-click Copy Model Link & governing LaTeX copy): https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/lab',
    '- Live 22-Tool /mcp Playground (5 tabs: Runner, Token Optimizer, Client Config Builder, Offline curl -i Header & PRM Auditor, 48h Migration Scope & Deliverables Builder): https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/playground',
    '  - Tab 2 — Client-Side tools/list Token Optimizer: https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/playground?tab=optimizer',
    '  - Tab 3 — Quick MCP Client Config Builder: https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/playground?tab=config',
    '  - Tab 4 — Offline curl -i Header & PRM Auditor (100% browser-local, 7 checks, 3-framework patches): https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/playground?tab=headers',
    '  - Tab 5 — 48h Migration Scope & Deliverables Builder (100% client-side, 20-file manifest, USD/JPY, Markdown brief): https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/playground?tab=sprint',
    '- 1080p Showcase (12-SKU catalog, 3-tier decision matrix & interactive Bundle Savings & Currency Estimator USD/JPY): https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/showcase',
    '- Order Claim Vault (8-ZIP self-serve directory + 2 Done-For-You 48h briefs): https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/claim',
    '- Streamable HTTP Public MCP (v2.2.0, 22 read-only tools): https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/mcp',
    '  Tools: diagnose_openapi_mcp_migration, convert_gpt_prompt_to_skill_md, convert_mcp_stdio_to_http, simulate_mcp_transport_error, analyze_mcp_sse_migration, design_mcp_oauth_scopes, advise_mcp_client_registration, score_mcp_readiness, audit_rfc9728_config, generate_rfc9728_prm_bundle, inspect_mcp_jwt_pkce, audit_mcp_http_headers, audit_mcp_tool_security, scan_mcp_tool_poisoning, audit_mcp_token_budget, diagnose_mcp_client_config, diff_mcp_tool_schemas, generate_mcp_migration_plan, audit_physics_latex, autofix_physics_latex, audit_si_units_latex, audit_bibtex_citations',
    '- 135-Route EN/JP GEO Hub & 30/30 EN/JP Interactive Browser Tools: https://yibai2175-ai.github.io/',
    '- EN Tools Index (30 tools incl. Token Cost ROI Calculator, Tool Poisoning Scanner, RFC 9728 PRM JSON Generator, MCP JWT aud/iss/scope & PKCE S256 Inspector, MCP stdio-to-Streamable-HTTP Migrator, MCP Error / CORS / 308 Redirect Simulator, MCP SSE-to-Streamable-HTTP Migrator, MCP OAuth 2.1 Scope Matrix Designer, MCP DCR vs CIMD Client Registration Advisor & MCP Production Readiness Scorecard): https://yibai2175-ai.github.io/tools/',
    '  - Tool #21 (EN) — MCP tools/list Token Cost & Migration ROI Calculator: https://yibai2175-ai.github.io/tools/mcp-token-cost-roi-calculator/',
    '  - Tool #22 (EN) — MCP Tool Poisoning & Prompt-Injection Scanner: https://yibai2175-ai.github.io/tools/mcp-tool-poisoning-scanner/',
    '  - Tool #23 (EN) — RFC 9728 PRM JSON & WWW-Authenticate Generator: https://yibai2175-ai.github.io/tools/rfc9728-prm-json-generator/',
    '  - Tool #24 (EN) — MCP OAuth 2.1 JWT aud/iss/scope & PKCE S256 Inspector: https://yibai2175-ai.github.io/tools/mcp-jwt-aud-pkce-inspector/',
    '  - Tool #25 (EN) — MCP stdio-to-Streamable-HTTP Migrator: https://yibai2175-ai.github.io/tools/mcp-stdio-to-streamable-http-migrator/',
    '  - Tool #26 (EN) — MCP Error / CORS / 308 Redirect Simulator: https://yibai2175-ai.github.io/tools/mcp-error-cors-redirect-simulator/',
    '  - Tool #27 (EN) — MCP SSE-to-Streamable-HTTP Migrator: https://yibai2175-ai.github.io/tools/mcp-sse-to-streamable-http-migrator/',
    '  - Tool #28 (EN) — MCP OAuth 2.1 Least-Privilege Scope & Step-Up Auth Designer: https://yibai2175-ai.github.io/tools/mcp-oauth-scope-matrix-designer/',
    '  - Tool #29 (EN) — MCP OAuth 2.1 DCR (RFC 7591) vs CIMD Client Registration Advisor: https://yibai2175-ai.github.io/tools/mcp-dcr-cimd-registration-advisor/',
    '  - Tool #30 (EN) — MCP Production Readiness Scorecard (10-Dimension Self-Audit): https://yibai2175-ai.github.io/tools/mcp-compliance-readiness-scorecard/',
    '- Japanese Hub & Free Tools (30/30 JP parity): https://yibai2175-ai.github.io/jp/ | https://yibai2175-ai.github.io/jp/tools/',
    '  - Tool #21 (JP) — MCP tools/list Token Cost & Migration ROI Calculator: https://yibai2175-ai.github.io/jp/tools/mcp-token-cost-roi-calculator/',
    '  - Tool #22 (JP) — MCP Tool Poisoning & Prompt-Injection Scanner: https://yibai2175-ai.github.io/jp/tools/mcp-tool-poisoning-scanner/',
    '  - Tool #23 (JP) — RFC 9728 PRM JSON & WWW-Authenticate Generator: https://yibai2175-ai.github.io/jp/tools/rfc9728-prm-json-generator/',
    '  - Tool #24 (JP) — MCP OAuth 2.1 JWT aud/iss/scope & PKCE S256 Inspector: https://yibai2175-ai.github.io/jp/tools/mcp-jwt-aud-pkce-inspector/',
    '  - Tool #25 (JP) — MCP stdio-to-Streamable-HTTP Migrator: https://yibai2175-ai.github.io/jp/tools/mcp-stdio-to-streamable-http-migrator/',
    '  - Tool #26 (JP) — MCP Error / CORS / 308 Redirect Simulator: https://yibai2175-ai.github.io/jp/tools/mcp-error-cors-redirect-simulator/',
    '  - Tool #27 (JP) — MCP SSE-to-Streamable-HTTP Migrator: https://yibai2175-ai.github.io/jp/tools/mcp-sse-to-streamable-http-migrator/',
    '  - Tool #28 (JP) — MCP OAuth 2.1 Least-Privilege Scope & Step-Up Auth Designer: https://yibai2175-ai.github.io/jp/tools/mcp-oauth-scope-matrix-designer/',
    '  - Tool #29 (JP) — MCP OAuth 2.1 DCR (RFC 7591) vs CIMD Client Registration Advisor: https://yibai2175-ai.github.io/jp/tools/mcp-dcr-cimd-registration-advisor/',
    '  - Tool #30 (JP) — MCP Production Readiness Scorecard (10-Dimension Self-Audit): https://yibai2175-ai.github.io/jp/tools/mcp-compliance-readiness-scorecard/',
    '- 6 Bilingual EN/JP MCP Migration & Security Guides:',
    '  - Fix Mcp-Session-Id, CORS & HTTP 308 (EN): https://yibai2175-ai.github.io/guides/fix-mcp-session-id-cors-308/',
    '  - Custom GPT Actions to OAuth 2.1 MCP (EN): https://yibai2175-ai.github.io/guides/custom-gpt-actions-to-oauth21-mcp/',
    '  - MCP Tool Poisoning & SSRF Defense (EN): https://yibai2175-ai.github.io/guides/mcp-tool-poisoning-ssrf-defense/',
    '  - Fix Mcp-Session-Id, CORS & HTTP 308 (JP): https://yibai2175-ai.github.io/jp/guides/fix-mcp-session-id-cors-308/',
    '  - Custom GPT Actions to OAuth 2.1 MCP (JP): https://yibai2175-ai.github.io/jp/guides/custom-gpt-actions-to-oauth21-mcp/',
    '  - MCP Tool Poisoning & SSRF Defense (JP): https://yibai2175-ai.github.io/jp/guides/mcp-tool-poisoning-ssrf-defense/',
    '',
    '## 2026 52-Server Live MCP Benchmark',
    '- Full Report: https://yibai2175-ai.github.io/reports/mcp-2026-compliance-benchmark/',
    '- Headline Results: 228/379 PASS (60.2%) applicable checks; 3/52 (5.8%) full 7/7 RFC 9728 / Streamable HTTP pass (including ActionBridge MCP 7/7).',
    '- Top Measured Failure Modes: 84.6% (44/52) missing Mcp-Session-Id expose, 30/52 failed trailing-slash safety, 28/52 failed CORS preflight.',
    '- CORS & HTTP 308 Middleware Generator: https://yibai2175-ai.github.io/tools/mcp-cors-308-middleware-generator/',
    '',
    '## 18 MIT Open-Source Repositories (github.com/yibai2175-ai)',
    '- actionbridge-mcp (v2.2.0), openapi-to-mcp-ts (v1.0.0), custom-gpt-to-skill-md (v1.0.0), mcp-security-audit (v1.0.0), mcp-token-budget-guard (v1.0.0), mcp-client-config-doctor (v1.0.0), mcp-server-benchmark (v1.0.0), mcp-rfc9728-probe (v1.0.0), mcp-oauth21-starter (v1.0.0), mcp-schema-diff (v1.0.0), bibtex-citation-auditor (v1.0.0), physics-latex-referee (v1.0.0), sympy-physics-verifier (v1.0.0), stem-animation-qa-cli (v1.0.0), arxiv-latex-preflight (v1.0.0), latex-si-units-auditor (v1.0.0), python-stem-physics-animations (v1.3.0), visual-algorithms-python (v1.2.0)',
    '',
    '## Verified Storefront — 11 Active Gumroad SKUs (yibai4.gumroad.com)',
    '- Pack 06 v6.0 — Production MCP & OAuth 2.1 Server Kit (22 templates / 66 tools): $19 w/ MCP19 (reg. $29) — https://yibai4.gumroad.com/l/wzhtph',
    '- All-Access Mega-Bundle v5.0 (Packs 01-06, 22 MCP templates / 66 tools): $45 w/ BUNDLE45 (reg. $59) — https://yibai4.gumroad.com/l/hrtmnw',
    '- Pack 04 v2.0 — AP/IB/Olympiad Math & Physics LaTeX + Python Kit (6 workbooks): $14 w/ CALC14 (reg. $19) — https://yibai4.gumroad.com/l/evgdqu',
    '- 48h Done-For-You MCP Migration Sprint: $149 fixed — https://yibai4.gumroad.com/l/tzjabr',
    '- Free Python STEM & OAuth 2.1 MCP Starter Pack v4.0 (8-Scene Colab + MCP Audits): $0+ — https://yibai4.gumroad.com/l/adsbb',
    '- Pack 01 v3.0 — STEM Visual Explainer Kit (10 Dual-Theme Scenes): $19 w/ EARLY19 (reg. $29) — https://yibai4.gumroad.com/l/zndgil',
    '- Pack 02 v3.0 — AI Physics Referee & SymPy Suite (8 Cross-Audit Suites): $24 — https://yibai4.gumroad.com/l/lekie',
    '- Pack 03 v2.0 — Visual Algorithms & Quantum Python Suite (7 Scenes): $14 w/ ALGO14 — https://yibai4.gumroad.com/l/nvhfdx',
    '- Pack 05 v2.0 — Dual-Theme PPTX Motion Deck Pack (232 Animations): $9 w/ DECK9 — https://yibai4.gumroad.com/l/gngmvv',
    '- 48h Custom Equation-Driven STEM Animation: $79 / $149 — https://yibai4.gumroad.com/l/kodakm',
    '- ActionBridge Migration & BYOK Portal Pass: $29 one-time — https://yibai4.gumroad.com/l/axmezq',
    '',
    '## Active Promo Codes',
    '- MCP19 — Pack 06 ($19, reg. $29)',
    '- BUNDLE45 — All-Access Mega-Bundle ($45, reg. $59)',
    '- CALC14 — Pack 04 ($14, reg. $19)',
    '- EARLY19 — Pack 01 ($19, reg. $29)',
    '- ALGO14 — Pack 03 ($14)',
    '- DECK9 — Pack 05 ($9)',
    '',
    '## Contact',
    '- Support & Inquiries: yibai2175@gmail.com',
    ''
  ].join('\n'));
});

app.get('/sitemap.xml', (_req, res) => {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/</loc>
    <lastmod>2026-12-22</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/showcase</loc>
    <lastmod>2026-12-22</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.95</priority>
  </url>
  <url>
    <loc>https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/lab</loc>
    <lastmod>2026-12-22</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.95</priority>
  </url>
  <url>
    <loc>https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/playground</loc>
    <lastmod>2026-12-22</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.95</priority>
  </url>
  <url>
    <loc>https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/claim</loc>
    <lastmod>2026-12-22</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.80</priority>
  </url>
</urlset>
`);
});

// Public Showcase, Interactive Lab, Live /mcp Playground & Self-Serve Claim routes
app.get(['/showcase', '/showcase/'], (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'showcase.html'));
});

app.get(['/lab', '/lab/'], (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'lab.html'));
});

app.get(['/playground', '/playground/'], (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'playground.html'));
});

app.get(['/claim', '/claim/'], (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'claim.html'));
});

// Serve index.html for main app and /p/:slug BYOK client portals
app.get('/p/:slug', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Never fall through to SPA HTML for private vault, missing demo assets, or unknown API paths
app.use('/private_vault', (_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use('/demos', (_req, res) => {
  res.status(404).json({ error: 'Demo asset not found' });
});

app.use('/og', (_req, res) => {
  res.status(404).json({ error: 'OpenGraph asset not found' });
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const port = Number(process.env.PORT || 8080);
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

app.listen(port, host, () => {
  console.log(`ActionBridge MCP listening on http://localhost:${port}`);
});
