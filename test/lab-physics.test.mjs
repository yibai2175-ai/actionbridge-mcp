import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const LAB_JS_PATH = path.join(PUBLIC_DIR, 'lab.js');
const LAB_HTML_PATH = path.join(PUBLIC_DIR, 'lab.html');

const LAB_JS = fs.readFileSync(LAB_JS_PATH, 'utf8');
const LAB_HTML = fs.readFileSync(LAB_HTML_PATH, 'utf8');

function extractBlock(source, regex, label) {
  const match = source.match(regex);
  assert.ok(match, `Could not extract ${label} from public/lab.js`);
  return match[1];
}

function evalExpression(expr) {
  return vm.runInNewContext(`(${expr})`, Object.create(null));
}

function extractFunctionSource(source, fnName) {
  const start = source.indexOf(`function ${fnName}(`);
  assert.ok(start !== -1, `Could not find function ${fnName} in public/lab.js`);
  const braceStart = source.indexOf('{', start);
  assert.ok(braceStart !== -1, `Could not find opening brace for ${fnName}`);
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let inLineComment = false;
  let inBlockComment = false;
  for (let i = braceStart; i < source.length; i += 1) {
    const ch = source[i];
    const next = source[i + 1];
    const prev = source[i - 1];
    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i += 1;
      }
      continue;
    }
    if (inSingle) {
      if (ch === "'" && prev !== '\\') inSingle = false;
      continue;
    }
    if (inDouble) {
      if (ch === '"' && prev !== '\\') inDouble = false;
      continue;
    }
    if (inTemplate) {
      if (ch === '`' && prev !== '\\') inTemplate = false;
      continue;
    }
    if (ch === '/' && next === '/') {
      inLineComment = true;
      i += 1;
      continue;
    }
    if (ch === '/' && next === '*') {
      inBlockComment = true;
      i += 1;
      continue;
    }
    if (ch === "'") {
      inSingle = true;
      continue;
    }
    if (ch === '"') {
      inDouble = true;
      continue;
    }
    if (ch === '`') {
      inTemplate = true;
      continue;
    }
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) return source.slice(start, i + 1);
    }
  }
  throw new Error(`Unclosed function body for ${fnName}`);
}

const THEMES = evalExpression(
  extractBlock(LAB_JS, /const THEMES = (\{[\s\S]*?\n\});/, 'THEMES')
);
const MODEL_META = evalExpression(
  extractBlock(LAB_JS, /const MODEL_META = (\{[\s\S]*?\n\});/, 'MODEL_META')
);
const STATE_BLOCK = extractBlock(LAB_JS, /const state = (\{[\s\S]*?\n\});/, 'state');
const MODEL_KEYS = Object.keys(MODEL_META);

const MODEL_SWITCHER_HTML = (LAB_HTML.match(/<div class="model-switcher"[\s\S]*?<\/div>/) || [''])[0];
const HTML_PILL_SLUGS = [...MODEL_SWITCHER_HTML.matchAll(/data-model="([^"]+)"/g)].map((m) => m[1]);

const LIVE_SITE_DEEP_LINK_SLUGS = [
  'foucault_pendulum_coriolis',
  'navier_stokes_karman_vortex',
  'kepler_three_body',
  'ising_2d_phase_transition',
  'wave_interference',       // double-slit interference
  'black_hole_lensing',      // Schwarzschild lensing
  'lorenz_attractor',        // Lorenz attractor
  'quantum_harmonic_oscillator' // QHO
];

function createFoucaultSandbox() {
  const constEarth = extractBlock(LAB_JS, /(const EARTH_OMEGA_RAD_S = [^;]+;)/, 'EARTH_OMEGA_RAD_S');
  const constEff = extractBlock(LAB_JS, /(const FOUCAULT_OMEGA_EFF = [^;]+;)/, 'FOUCAULT_OMEGA_EFF');
  const fnCompute = extractFunctionSource(LAB_JS, 'computeFoucaultMetrics');
  const fnReset = extractFunctionSource(LAB_JS, 'resetFoucault');
  const fnStep = extractFunctionSource(LAB_JS, 'stepFoucault');

  const sandbox = vm.createContext({
    state: {
      foucault_pendulum_coriolis: {
        latDeg: 48.86,
        speedScale: 1.0,
        trailLen: 1100,
        x: 0.92,
        y: 0.0,
        vx: 0.0,
        vy: 0.0,
        simTime: 0.0,
        trail: [],
        trailAccum: 0.0,
        presetIdx: 0
      }
    },
    Math,
    Number
  });

  vm.runInContext(
    `${constEarth}\n${constEff}\n${fnCompute}\n${fnReset}\n${fnStep}`,
    sandbox
  );
  return sandbox;
}

function createLbmSandbox() {
  const constEx = extractBlock(LAB_JS, /(const LBM_EX = \[[^\]]+\];)/, 'LBM_EX');
  const constEy = extractBlock(LAB_JS, /(const LBM_EY = \[[^\]]+\];)/, 'LBM_EY');
  const constW = extractBlock(LAB_JS, /(const LBM_W = \[[^\]]+\];)/, 'LBM_W');
  const constOpp = extractBlock(LAB_JS, /(const LBM_OPP = \[[^\]]+\];)/, 'LBM_OPP');
  const fnEq = extractFunctionSource(LAB_JS, 'lbmEq');
  const fnSt = extractFunctionSource(LAB_JS, 'lbmStrouhalRoshko');
  const fnReset = extractFunctionSource(LAB_JS, 'resetKarmanVortex');
  const fnStep = extractFunctionSource(LAB_JS, 'stepKarmanVortex');

  const sandbox = vm.createContext({
    state: {
      navier_stokes_karman_vortex: {
        nx: 128,
        ny: 56,
        cx: 30,
        cy: 28,
        r: 6,
        u0: 0.085,
        reynolds: 140,
        stepsPerFrame: 6,
        stepCount: 0,
        f: null,
        fNew: null,
        ux: null,
        uy: null,
        rho: null,
        vort: null,
        solid: null,
        probeHistory: [],
        lastCrossStep: -1,
        measuredFreq: 0.0,
        measuredSt: 0.0
      }
    },
    Math,
    Number,
    Float32Array,
    Uint8Array
  });

  vm.runInContext(
    `${constEx}\n${constEy}\n${constW}\n${constOpp}\n${fnEq}\n${fnSt}\n${fnReset}\n${fnStep}\n` +
      'globalThis.__LBM__ = { LBM_EX, LBM_EY, LBM_W, LBM_OPP };',
    sandbox
  );
  return sandbox;
}

describe('/lab v6.5 syntax, schema & version hygiene', () => {
  it('node --check public/lab.js exits cleanly with zero syntax errors', () => {
    assert.doesNotThrow(() => {
      execFileSync(process.execPath, ['--check', LAB_JS_PATH], { stdio: 'pipe' });
    });
  });

  it('public/lab.html JSON-LD block parses cleanly as schema.org WebApplication v6.5', () => {
    const match = LAB_HTML.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(match, 'public/lab.html must contain a JSON-LD script block');
    const ld = JSON.parse(match[1]);
    assert.equal(ld['@context'], 'https://schema.org');
    assert.equal(ld['@type'], 'WebApplication');
    assert.match(ld.name, /v6\.5/);
    assert.equal(ld.isAccessibleForFree, true);
    assert.ok(Array.isArray(ld.subjectOf) && ld.subjectOf.length >= 4);
  });

  it('public/lab.js header and public/lab.html declare 24-model /lab v6.5 milestone', () => {
    assert.match(LAB_JS.split('\n')[0], /Lab v6\.5.*24-Model/i);
    assert.match(LAB_HTML, /Interactive STEM Lab v6\.5/);
    assert.equal(HTML_PILL_SLUGS.length, 24);
  });

  it('zero stale 16-Model Lab, 22-Model, or /lab v6.0 strings exist across public/', () => {
    const stalePatterns = [
      /16-Model/i,
      /22-Model/i,
      /\/lab\s+v6\.0/i,
      /Interactive\s+(?:STEM\s+)?Lab\s+v6\.0/i
    ];
    const htmlAndJsFiles = fs.readdirSync(PUBLIC_DIR)
      .filter((name) => /\.(html|js|css)$/.test(name) && name !== 'client.bundle.js');
    for (const file of htmlAndJsFiles) {
      const content = fs.readFileSync(path.join(PUBLIC_DIR, file), 'utf8');
      for (const re of stalePatterns) {
        assert.doesNotMatch(content, re, `Stale string matching ${re} found in public/${file}`);
      }
    }
  });
});

describe('/lab v6.5 24-model registry & renderer invariants', () => {
  it('MODEL_META contains exactly 24 unique model IDs', () => {
    assert.equal(MODEL_KEYS.length, 24);
    assert.equal(new Set(MODEL_KEYS).size, 24);
  });

  it('public/lab.html contains exactly 24 unique data-model buttons matching MODEL_META 1:1', () => {
    assert.equal(HTML_PILL_SLUGS.length, 24);
    assert.equal(new Set(HTML_PILL_SLUGS).size, 24);
    assert.deepEqual(HTML_PILL_SLUGS, MODEL_KEYS);
  });

  it('every model has non-empty title, category tag, description, actionLabel, and zero sales offerKey', () => {
    assert.equal(LAB_JS.includes('OFFER_CATALOG'), false);
    for (const id of MODEL_KEYS) {
      const meta = MODEL_META[id];
      assert.equal(typeof meta.title, 'string', `${id}.title must be a string`);
      assert.ok(meta.title.trim().length >= 8, `${id}.title must be descriptive`);
      assert.equal(typeof meta.tag, 'string', `${id}.tag must be a string`);
      assert.ok(/^\d{2}\s·\s.+/.test(meta.tag.trim()), `${id}.tag must follow "NN · CATEGORY" format, got: ${meta.tag}`);
      assert.equal(typeof meta.desc, 'string', `${id}.desc must be a string`);
      assert.ok(meta.desc.trim().length >= 30, `${id}.desc must be non-empty`);
      assert.equal(typeof meta.actionLabel, 'string', `${id}.actionLabel must be a string`);
      assert.ok(meta.actionLabel.trim().length >= 4, `${id}.actionLabel must be non-empty`);
      assert.equal('offerKey' in meta, false, `${id} must not carry sales offerKey`);
    }
  });

  it('model category tags are sequentially numbered 01 through 24 with no gaps or duplicates', () => {
    const numbers = MODEL_KEYS.map((id) => MODEL_META[id].tag.slice(0, 2));
    const expected = Array.from({ length: 24 }, (_, i) => String(i + 1).padStart(2, '0'));
    assert.deepEqual(numbers, expected);
  });

  it('every model has an initial state block in state', () => {
    for (const id of MODEL_KEYS) {
      assert.match(STATE_BLOCK, new RegExp(`^  ${id}: \\{`, 'm'), `Missing state.${id} initializer`);
    }
  });

  it('every model has a renderer dispatch in tick() calling a defined function with drawStudioChrome equation (except badge-free editorial dct)', () => {
    for (const id of MODEL_KEYS) {
      const dispatchRe = new RegExp(`(?:else )?if \\(state\\.activeModel === '${id}'\\) (render\\w+)\\(ctx, theme\\);`);
      const dispatchMatch = LAB_JS.match(dispatchRe);
      assert.ok(dispatchMatch, `Missing render dispatch for model "${id}"`);
      const fnName = dispatchMatch[1];
      const fnSrc = extractFunctionSource(LAB_JS, fnName);
      const chromeIdx = fnSrc.indexOf('drawStudioChrome(');
      if (id === 'dct') {
        assert.equal(chromeIdx, -1, 'Editorial renderDct must not call drawStudioChrome');
        assert.ok(fnSrc.includes("'Original'"), 'renderDct missing Original label');
        assert.ok(fnSrc.includes("'Reconstruction'"), 'renderDct missing Reconstruction label');
      } else {
        assert.ok(chromeIdx !== -1, `Renderer ${fnName} for "${id}" must call drawStudioChrome`);
        const chromeSlice = fnSrc.slice(chromeIdx, chromeIdx + 700);
        assert.ok(
          chromeSlice.includes(`MODEL_META.${id}.tag`),
          `Renderer ${fnName} must pass MODEL_META.${id}.tag to drawStudioChrome`
        );
        const commaCount = (chromeSlice.match(/,/g) || []).length;
        assert.ok(commaCount >= 4, `Renderer ${fnName} must supply equation/subtitle argument to drawStudioChrome`);
      }
    }
  });

  it('every model is wired across controls, telemetry, step loop, and reset branches', () => {
    for (const id of MODEL_KEYS) {
      const occurrences = (LAB_JS.match(new RegExp(`activeModel === '${id}'`, 'g')) || []).length;
      assert.ok(occurrences >= 4, `Model "${id}" only appears in ${occurrences} activeModel branches (expected >= 4)`);
    }
  });

  it('Dark Cinema and Lecture Paper themes define identical palette keys', () => {
    const darkKeys = Object.keys(THEMES.dark).sort();
    const paperKeys = Object.keys(THEMES.paper).sort();
    assert.deepEqual(darkKeys, paperKeys);
    assert.equal(THEMES.dark.isDark, true);
    assert.equal(THEMES.paper.isDark, false);
  });

  it('all 8 live-site featured deep-link slugs exist in MODEL_META and lab.html', () => {
    for (const slug of LIVE_SITE_DEEP_LINK_SLUGS) {
      assert.ok(MODEL_META[slug], `Expected featured deep-link slug "${slug}" in MODEL_META`);
      assert.ok(HTML_PILL_SLUGS.includes(slug), `Expected featured deep-link slug "${slug}" in public/lab.html`);
    }
  });

  it('every ?model=<slug> deep link across public/*.html resolves to a valid MODEL_META key', () => {
    const htmlFiles = fs.readdirSync(PUBLIC_DIR).filter((name) => name.endsWith('.html'));
    let linkCount = 0;
    for (const file of htmlFiles) {
      const content = fs.readFileSync(path.join(PUBLIC_DIR, file), 'utf8');
      for (const m of content.matchAll(/\?model=([a-z0-9_]+)/g)) {
        linkCount += 1;
        assert.ok(MODEL_META[m[1]], `Broken deep link ?model=${m[1]} in public/${file}`);
      }
    }
    assert.ok(linkCount >= 2, `Expected at least 2 ?model= links across public/*.html, found ${linkCount}`);
  });
});

describe('Foucault pendulum Coriolis mathematical invariants', () => {
  it('North Pole (+90 deg) precesses clockwise with exact 24.00 h period and +15 deg/h drift', () => {
    const sb = createFoucaultSandbox();
    sb.state.foucault_pendulum_coriolis.latDeg = 90.0;
    const m = sb.computeFoucaultMetrics();
    assert.ok(Math.abs(m.periodHours - 24.0) < 1e-12);
    assert.ok(Math.abs(m.degPerHour - 15.0) < 1e-12);
    assert.match(m.hemisphere, /Northern.*CW/i);
  });

  it('South Pole (-90 deg) precesses counter-clockwise with exact 24.00 h period and -15 deg/h drift', () => {
    const sb = createFoucaultSandbox();
    sb.state.foucault_pendulum_coriolis.latDeg = -90.0;
    const m = sb.computeFoucaultMetrics();
    assert.ok(Math.abs(m.periodHours - 24.0) < 1e-12);
    assert.ok(Math.abs(m.degPerHour + 15.0) < 1e-12);
    assert.match(m.hemisphere, /Southern.*CCW/i);
  });

  it('Paris (+48.86 deg) and Tokyo (+35.68 deg) match T = 24h / |sin(phi)| within 1e-12', () => {
    const sb = createFoucaultSandbox();
    for (const lat of [48.86, 35.68, -33.87]) {
      sb.state.foucault_pendulum_coriolis.latDeg = lat;
      const m = sb.computeFoucaultMetrics();
      const expected = 24.0 / Math.abs(Math.sin((lat * Math.PI) / 180));
      assert.ok(Math.abs(m.periodHours - expected) < 1e-12, `Mismatch at lat=${lat}: ${m.periodHours} vs ${expected}`);
    }
  });

  it('Equator (0 deg) and near-equator (0.2 deg) avoid division-by-zero NaN and report no precession safely', () => {
    const sb = createFoucaultSandbox();
    for (const lat of [0.0, 0.2, -0.2]) {
      sb.state.foucault_pendulum_coriolis.latDeg = lat;
      const m = sb.computeFoucaultMetrics();
      assert.equal(m.periodHours, Infinity);
      assert.equal(Number.isNaN(m.periodHours), false);
      assert.equal(Number.isFinite(m.degPerHour), true);
      assert.equal(Number.isFinite(m.coriolisMag), true);
      assert.match(m.hemisphere, /Equator/i);
    }
    assert.match(LAB_JS, /Number\.isFinite\(m\.periodHours\)\s*\?\s*`\$\{m\.periodHours\.toFixed\(2\)\} h`/);
  });

  it('Foucault RK4 integration stays finite and preserves swing amplitude at Paris and Equator', () => {
    const sb = createFoucaultSandbox();
    for (const lat of [48.86, 0.0, -33.87]) {
      sb.state.foucault_pendulum_coriolis.latDeg = lat;
      sb.resetFoucault(true);
      const fp = sb.state.foucault_pendulum_coriolis;
      assert.ok(fp.trail.length > 50, `Expected populated rosette trail at lat=${lat}`);
      for (const val of [fp.x, fp.y, fp.vx, fp.vy, fp.simTime]) {
        assert.ok(Number.isFinite(val), `Non-finite Foucault state at lat=${lat}`);
      }
      // Total mechanical energy E = 0.5*(vx^2 + vy^2 + x^2 + y^2) should remain conserved (0.5 * 0.92^2)
      const e0 = 0.5 * 0.92 * 0.92;
      const eNow = 0.5 * (fp.vx * fp.vx + fp.vy * fp.vy + fp.x * fp.x + fp.y * fp.y);
      assert.ok(Math.abs(eNow - e0) / e0 < 1e-4, `Foucault RK4 energy drift too large at lat=${lat}: ${eNow} vs ${e0}`);
    }
  });
});

describe('D2Q9 Lattice-Boltzmann Kármán Vortex Street invariants', () => {
  it('LBM_W discrete weights sum to 1.0 within ±1e-12', () => {
    const sb = createLbmSandbox();
    const sum = sb.__LBM__.LBM_W.reduce((acc, w) => acc + w, 0);
    assert.ok(Math.abs(sum - 1.0) <= 1e-12, `LBM_W sum ${sum} drifted from 1.0`);
    assert.equal(sb.__LBM__.LBM_W.length, 9);
  });

  it('D2Q9 velocity stencil satisfies zeroth/first/second moment isotropy', () => {
    const sb = createLbmSandbox();
    const { LBM_EX: ex, LBM_EY: ey, LBM_W: w } = sb.__LBM__;
    let mx = 0;
    let my = 0;
    let mxx = 0;
    let myy = 0;
    let mxy = 0;
    for (let q = 0; q < 9; q += 1) {
      mx += w[q] * ex[q];
      my += w[q] * ey[q];
      mxx += w[q] * ex[q] * ex[q];
      myy += w[q] * ey[q] * ey[q];
      mxy += w[q] * ex[q] * ey[q];
    }
    assert.ok(Math.abs(mx) <= 1e-12);
    assert.ok(Math.abs(my) <= 1e-12);
    assert.ok(Math.abs(mxx - 1 / 3) <= 1e-12);
    assert.ok(Math.abs(myy - 1 / 3) <= 1e-12);
    assert.ok(Math.abs(mxy) <= 1e-12);
  });

  it('LBM_OPP is a valid involution negating every discrete velocity vector', () => {
    const sb = createLbmSandbox();
    const { LBM_EX: ex, LBM_EY: ey, LBM_OPP: opp } = sb.__LBM__;
    assert.equal(opp.length, 9);
    for (let q = 0; q < 9; q += 1) {
      const o = opp[q];
      assert.equal(opp[o], q, `LBM_OPP[${o}] should equal ${q}`);
      assert.equal(ex[o] + ex[q], 0, `ex mismatch for opp[${q}]`);
      assert.equal(ey[o] + ey[q], 0, `ey mismatch for opp[${q}]`);
    }
  });

  it('lbmEq conserves macroscopic mass and momentum within ±1e-12', () => {
    const sb = createLbmSandbox();
    const { LBM_EX: ex, LBM_EY: ey, LBM_W: w } = sb.__LBM__;
    const rho0 = 1.07;
    const ux0 = 0.085;
    const uy0 = -0.023;
    const uSq = ux0 * ux0 + uy0 * uy0;
    let rho = 0;
    let jx = 0;
    let jy = 0;
    for (let q = 0; q < 9; q += 1) {
      const feq = sb.lbmEq(w[q], rho0, ux0, uy0, ex[q], ey[q], uSq);
      rho += feq;
      jx += feq * ex[q];
      jy += feq * ey[q];
    }
    assert.ok(Math.abs(rho - rho0) <= 1e-12);
    assert.ok(Math.abs(jx - rho0 * ux0) <= 1e-12);
    assert.ok(Math.abs(jy - rho0 * uy0) <= 1e-12);
  });

  it('stepKarmanVortex uses mutable let f/fNew double-buffer swap (not const bug)', () => {
    const fnSrc = extractFunctionSource(LAB_JS, 'stepKarmanVortex');
    assert.match(fnSrc, /\blet\s+f\s*=\s*kv\.f\s*;/, 'stepKarmanVortex must declare let f = kv.f');
    assert.match(fnSrc, /\blet\s+fNew\s*=\s*kv\.fNew\s*;/, 'stepKarmanVortex must declare let fNew = kv.fNew');
    assert.doesNotMatch(fnSrc, /\bconst\s+f\s*=\s*kv\.f\s*;/, 'stepKarmanVortex must not declare immutable const f');
    assert.doesNotMatch(fnSrc, /\bconst\s+fNew\s*=\s*kv\.fNew\s*;/, 'stepKarmanVortex must not declare immutable const fNew');
    assert.match(fnSrc, /const\s+tmp\s*=\s*f;\s*f\s*=\s*fNew;\s*fNew\s*=\s*tmp;\s*kv\.f\s*=\s*f;\s*kv\.fNew\s*=\s*fNew;/);
    assert.match(fnSrc, /spd\s*>\s*0\.22/, 'stepKarmanVortex must clamp excessive velocity magnitudes');
  });

  it('stepKarmanVortex swaps buffer identities on 1 step and stays finite over 24 steps', () => {
    const sb = createLbmSandbox();
    sb.resetKarmanVortex(false);
    const kv = sb.state.navier_stokes_karman_vortex;
    const origF = kv.f;
    const origFNew = kv.fNew;

    sb.stepKarmanVortex(1);
    assert.equal(kv.f, origFNew, 'kv.f must point to former fNew after 1 step');
    assert.equal(kv.fNew, origF, 'kv.fNew must point to former f after 1 step');
    assert.equal(kv.stepCount, 1);

    sb.stepKarmanVortex(23);
    assert.equal(kv.stepCount, 24);
    let rhoSum = 0;
    let fluidCount = 0;
    for (let i = 0; i < kv.nx * kv.ny; i += 1) {
      assert.ok(Number.isFinite(kv.ux[i]), `Non-finite ux at cell ${i}`);
      assert.ok(Number.isFinite(kv.uy[i]), `Non-finite uy at cell ${i}`);
      assert.ok(Number.isFinite(kv.rho[i]), `Non-finite rho at cell ${i}`);
      assert.ok(Number.isFinite(kv.vort[i]), `Non-finite vort at cell ${i}`);
      if (!kv.solid[i]) {
        rhoSum += kv.rho[i];
        fluidCount += 1;
      }
    }
    const meanRho = rhoSum / fluidCount;
    assert.ok(Math.abs(meanRho - 1.0) < 0.05, `Mean fluid density drifted too far from 1.0: ${meanRho}`);
  });

  it('lbmStrouhalRoshko returns 0 below Re_c = 47 and ~0.16-0.21 in vortex-shedding regime', () => {
    const sb = createLbmSandbox();
    assert.equal(sb.lbmStrouhalRoshko(30), 0.0);
    assert.equal(sb.lbmStrouhalRoshko(46.9), 0.0);
    const st100 = sb.lbmStrouhalRoshko(100);
    const st140 = sb.lbmStrouhalRoshko(140);
    assert.ok(st100 > 0.15 && st100 < 0.18, `Unexpected St(100) = ${st100}`);
    assert.ok(st140 > 0.17 && st140 < 0.20, `Unexpected St(140) = ${st140}`);
    assert.ok(st140 > st100, 'Strouhal number must increase monotonically with Re in laminar shedding band');
  });
});

describe('Cross-model numerical safety invariants', () => {
  it('Ising Onsager critical temperature constant matches 2 / ln(1 + sqrt(2)) within 1e-12', () => {
    const expr = extractBlock(LAB_JS, /const ISING_TC = ([^;]+);/, 'ISING_TC');
    const tc = evalExpression(expr);
    const expected = 2.0 / Math.log(1.0 + Math.SQRT2);
    assert.ok(Math.abs(tc - expected) <= 1e-12);
    assert.ok(Math.abs(tc - 2.269185314213022) <= 1e-12);
  });

  it('public/lab.js includes Number.isFinite guards and range clamps to prevent NaN/Infinity crashes', () => {
    const finiteGuards = (LAB_JS.match(/Number\.isFinite\(/g) || []).length;
    const clamps = (LAB_JS.match(/Math\.max\([^;\n]*Math\.min\(/g) || []).length;
    assert.ok(finiteGuards >= 10, `Expected >= 10 Number.isFinite guards in lab.js, found ${finiteGuards}`);
    assert.ok(clamps >= 40, `Expected >= 40 Math.max/Math.min clamps in lab.js, found ${clamps}`);
  });
});
