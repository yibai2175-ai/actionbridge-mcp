# ActionBridge MCP

[![CI](https://github.com/yibai2175-ai/actionbridge-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/yibai2175-ai/actionbridge-mcp/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-0f766e.svg)](LICENSE)
[![RFC 9728 Probe](https://img.shields.io/badge/RFC%209728%20Probe-7%2F7%20PASS-0b6343.svg)](https://github.com/yibai2175-ai/mcp-rfc9728-probe)

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-yibai2175-ai-actionbridge-mcp-7c28866c/badge.svg)](https://www.tensorblock.co/mcp/servers/github-yibai2175-ai-actionbridge-mcp-7c28866c)

Migrate retired **Custom GPT Actions** and personal **Gemini Gems** into 2026-compliant **OAuth 2.1 Remote MCP Servers**, portable **`SKILL.md`** bundles, and standalone **BYOK Client Portals** — paired with **Yibai Studio's 24-Model 60fps Interactive STEM Lab v6.5**, **9-Check 3-State Physics LaTeX Linter**, and **1080p Video Showcase**.

- **Live Web Workbench (Cloud Run):** https://actionbridge-mcp-hf3mflzhvq-de.a.run.app
- **Interactive 60fps STEM Lab v6.5 & LaTeX Linter (`/lab`):** https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/lab
- **Live 1080p Video Showcase (`/showcase`):** https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/showcase
- **Self-Serve Order Claim & License Vault (`/claim`):** https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/claim
- **Buyer Case Studies:** [48h Stripe GPT → MCP Migration](https://yibai2175-ai.github.io/case-studies/stripe-gpt-to-mcp-48h/) · [STEM Physics Explainer Reel (SymPy-Verified)](https://yibai2175-ai.github.io/case-studies/stem-physics-explainer-reel/)
- **SEO & GEO Hub (30 free `/tools/`, `/jp/`, `/jp/tools/`, `llms.txt`):** https://yibai2175-ai.github.io/guides/ · [30 Free Browser Tools](https://yibai2175-ai.github.io/tools/) · [日本語ハブ (`/jp/`)](https://yibai2175-ai.github.io/jp/) · [無料ツール (`/jp/tools/`)](https://yibai2175-ai.github.io/jp/tools/) · [`/llms.txt`](https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/llms.txt)
- **Engineering Guide:** [`docs/guides/01_migrating_retired_custom_gpts_and_gems_to_oauth21_mcp.md`](docs/guides/01_migrating_retired_custom_gpts_and_gems_to_oauth21_mcp.md) · **[Read on Dev.to](https://dev.to/yibai2175/migrating-retired-custom-gpts-and-gemini-gems-to-oauth-21-remote-mcp-servers-and-byok-portals-2oc5)**
- **RFC 9728 Metadata:** https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/.well-known/oauth-protected-resource
- **Verified MCP Directories:** [TensorBlock](https://www.tensorblock.co/mcp/servers/github-yibai2175-ai-actionbridge-mcp-7c28866c) · [Serverdex](https://serverdex.io/server/io-github-yibai2175-ai-actionbridge-mcp)

```text
mcp-rfc9728-probe --public-mcp https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/mcp
Result: 7/7 RFC 9728 probe PASS (canonical /mcp · trailing-slash 308 redirect · JSON-RPC 2.0 initialize & tools/list · 22 read-only tools)
```

> **2026 52-Server Live Benchmark: 3/52 (5.8%) Full 7/7 RFC 9728 PASS — ActionBridge MCP 7/7** (228/379 applicable checks PASS; 44/52 missing `Mcp-Session-Id` expose, 30/52 failed trailing-slash safety, 28/52 failed CORS preflight) — [Read the Benchmark Report](https://yibai2175-ai.github.io/reports/mcp-2026-compliance-benchmark/) · [CORS &amp; 308 Middleware Generator](https://yibai2175-ai.github.io/tools/mcp-cors-308-middleware-generator/) · [Live `/mcp` Playground](https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/playground) · [Showcase (`/showcase`)](https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/showcase) · [Claim Order (`/claim`)](https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/claim) · [Pack 06 v6.0 ($19 w/ `MCP19`)](https://yibai4.gumroad.com/l/wzhtph)

![ActionBridge MCP RFC 9728 & OAuth 2.1 Architecture](https://yibai2175-ai.github.io/assets/devto/fig_5306139.png)

![ActionBridge MCP Demo](docs/actionbridge_demo.gif)

---

## Why ActionBridge?

- Consumer Custom GPTs were retired on **Dec 11, 2026** (Enterprise/FedRAMP cutoff: **Feb 28, 2027**), and personal Gemini Gems were removed on **Dec 17, 2026** (Workspace transitions begin **March 2027**).
- Native platform transitions strip external **OpenAPI Custom Actions** and break external `chatgpt.com/g/` share links.
- 2026 ChatGPT Connectors, Claude Custom Connectors, and Cursor require **Streamable HTTP (`/mcp`) + OAuth 2.1 (PKCE S256 + RFC 9728 Metadata)** and reject static `X-API-Key` / `Bearer` headers.

---

## Open-Source CLI Linter (Offline & Local, MIT)

Run a deterministic **9-check** MCP + OAuth 2.1 / RFC 9728 compliance audit on any OpenAPI 3.x JSON/YAML spec offline (zero network calls):

```bash
git clone https://github.com/yibai2175-ai/actionbridge-mcp
cd actionbridge-mcp
npm install
node bin/actionbridge-lint.mjs --self-test
node lib/latex-audit.mjs --self-test
node bin/actionbridge-lint.mjs ./your-gpt-openapi.json --title "My Assistant" --export-dir ./out-bundle
```

The deterministic analyzer ([`lib/diagnose.mjs`](lib/diagnose.mjs), **v1.5.0**) recursively resolves local OpenAPI **`$ref` / `allOf` / `oneOf` / `anyOf`** schemas, auto-detects `upstreamAuth` (`bearer`, `apiKey` header/query, or `none`), and evaluates:
1. `RETIRED_HOST_LINK` — Detects `chatgpt.com/g/` and `gemini.google.com/gem` host lock-in.
2. `OPENAPI_PRESENT` / `OPENAPI_VALID` — Validates OpenAPI 3.x JSON and YAML specifications.
3. `HTTPS_UPSTREAM` — Enforces public `https://` upstream URLs and blocks loopback/private RFC1918/metadata IPs (`isSafePublicHttpsUrl`).
4. `STATIC_API_KEY_BLOCKER` — Flags static `apiKey` / `Bearer` security schemes rejected by 2026 remote MCP connectors.
5. `OPERATION_IDS` — Verifies or deterministically synthesizes MCP tool names from OpenAPI routes.
6. `MCP_ANNOTATIONS` — Infers `readOnlyHint`, `destructiveHint`, `idempotentHint`, and `openWorldHint` safety hints.
7. `SKILL_INSTRUCTIONS` — Audits assistant instructions for vendor-locked tool references and builds portable `SKILL.md` frontmatter.
8. `OAUTH_DISCOVERY` — Highlights missing RFC 9728 `/.well-known/oauth-protected-resource` and PKCE S256 metadata.
9. `RFC9728_CANONICAL_PROBE` — Verifies canonical `401 WWW-Authenticate: Bearer resource_metadata=...` discovery header wiring across exported Worker and Node 22 targets.

**9-File Multi-Target Bundle (`--export-dir` & 1-Click Browser `.ZIP`):** Exports `SKILL.md`, `.mcp.json`, `worker.ts`, `wrangler.toml`, `node-server/package.json`, `node-server/server.mjs` (zero-dependency Node 22 OAuth 2.1 PKCE `S256` server with RFC 9728 `401 WWW-Authenticate` challenge), `clients/claude_desktop_and_cursor.json`, `README_DEPLOY.md`, and `diagnostic-report.json`. The live web workbench also includes an **Interactive MCP JSON-RPC 2.0 Protocol Inspector** (`initialize`, `tools/list`, `tools/call`).

---

## Interactive Browser Lab v6.5 (`/lab`) & Physics LaTeX Auto-Fixer

The live Cloud Run deployment also hosts the **Interactive STEM Lab v6.5** ([`public/lab.html`](public/lab.html), [`public/lab.js`](public/lab.js)) — now featuring **24 real-time 60fps Canvas models** including **23. Foucault Pendulum & Coriolis Precession** (`?model=foucault_pendulum_coriolis`) and **24. 2D D2Q9 Lattice-Boltzmann Kármán Vortex Street** (`?model=navier_stokes_karman_vortex`).

- **24-Model 60fps HTML5 Canvas Sandbox (`/lab v6.5`):** Real-time explorers for **1–16** (Photonic Time-Reflection, Joukowsky Airfoil Lift, Shifted Extrema, 8×8 2D Cosine Basis, Bloch Sphere & Lindblad Decoherence, 1D SSH Winding, Hofstadter Butterfly, Elliptic Curve Group Law, Mohr's Circle & Euler Buckling, Neural Saddle Escape, Double Pendulum Chaos, Complex Fourier Epicycles, Lorenz Strange Attractor, Double-Slit Wave Interference, Schwarzschild Gravitational Lensing, Coupled Oscillators) plus **17–24** (Maxwell 1D Yee-Grid FDTD, Quantum Harmonic Oscillator, 2D Navier-Stokes Vortex, Schrödinger Barrier Tunneling, Kepler Three-Body Choreography, 2D Ising Phase Transition, **Foucault Pendulum Coriolis Rosette**, and **2D Kármán Vortex Street LBM**) — with **Dark Cinema ↔ Lecture Paper** theme switching, shareable `?model=&theme=` deep links (`#btn-share-model`), **1920×1080 PNG**, and **5s WebM `MediaRecorder` clip export**.
- **Deterministic 9-Check, 3-State Physics LaTeX Linter & 1-Click Auto-Fixer (`POST /api/latex-audit` & `POST /api/latex-autofix`, [`lib/latex-audit.mjs`](lib/latex-audit.mjs)):** Zero-GenAI equation referee returning explicit **`VERIFIED` / `REFUTED` / `UNDECIDED`** verdicts (`#latex-verdict-badge`) + one-click deterministic repair (`Copy .tex` / `Download .tex`) covering balanced math delimiters/environments, symbol & subscript drift, `\vec` vs. `\mathbf` mixing, italic `dx/dt` differentials, unclosed `\left`/`\right` & commutators, missing `\label{eq:...}` tags, wide two-column PRB/APS overflow (`>75` tokens), dropped physical constants (`\hbar`, $k_B$, $c$), and **`NUMERIC_IDENTITY_SANITY`** (Check #9).

---

## Server-Verified BYOK & `/api/bridges` Architecture

1. **Free 30-Second Compliance Diagnostic (`POST /api/diagnose`)**  
   Zero-login 9-check audit returning a readiness score, extracted MCP tool definitions with safety hints, RFC 9728 `WWW-Authenticate` probe status, and a 14-line `SKILL.md` preview.

2. **Server-Verified Bridge Persistence & Publishing (`POST /api/bridges`, `POST /api/bridges/:bridgeId/publish`)**  
   Authenticated via Google Sign-In (Firebase Auth Bearer ID token). The Express backend re-runs `diagnoseMigration` and `isSafePublicHttpsUrl` checks server-side, computes a user-scoped slug (`<base>-<sha256_uid_8>`), and executes Firestore transactions (`actionbridge-db`) via Firebase Admin SDK to enforce ownership, active license entitlements, and plan bridge quotas. Direct client `create`/`update` writes on `/bridges` and all client writes on `/entitlements`, `/gumroad_sales`, and `/custom_orders` are denied in `firestore.rules`.

3. **Self-Serve Gumroad Claim Vault & Licensing (`POST /api/claim/verify`, `POST /api/license/verify`, `/claim`)**  
   Verifies Gumroad orders by `Sale ID + Checkout Email` or `License Key` server-side (`https://api.gumroad.com/v2/licenses/verify` + webhook-synced `gumroad_sales`), activates `entitlements/{uid}` for Pass/Pro plans, issues short-lived HMAC-signed ZIP downloads (`GET /api/claim/download`) across **Pack 01–02 v3.0, Pack 03–05 v2.0, Pack 06 v6.0, the Starter Pack v4.0 & the All-Access Bundle v5.0**, and accepts custom brief submissions (`POST /api/claim/custom-brief`) for both `$79/$149` Custom STEM Reels and the `$149` 48h MCP Migration Sprint.

4. **Portable `SKILL.md` + Cloudflare Worker OAuth 2.1 Exporter (`POST /api/export-bundle`)**  
   Generates `SKILL.md`, `.mcp.json`, and a ready-to-deploy `@cloudflare/workers-oauth-provider` TypeScript Worker (`cloudflare-worker/package.json`, `cloudflare-worker/wrangler.toml`, `cloudflare-worker/src/index.ts`) implementing Streamable HTTP `/mcp` and `/.well-known/oauth-protected-resource`.

5. **Zero-Key-Storage BYOK Client Portals (`/p/:slug`, `GET /api/portal/:slug`, `POST /api/portal/:slug/tool`)**  
   Replaces retired external share URLs with a standalone visitor interface. End users supply their own OpenAI (`gpt-4o-mini` / `gpt-4o`) or Google Gemini (`gemini-2.5-flash`) API key strictly in browser memory (direct browser-to-provider inference; zero server key storage, zero token markup), paired with an SSRF-validated tool execution endpoint when the owner's portal and entitlement are active.

6. **Streamable HTTP Remote MCP (`GET/POST /mcp/:slug`)**  
   Managed JSON-RPC endpoint (`protocolVersion: "2026-06-18"`) supporting `initialize`, `notifications/initialized`, `ping`, `tools/list`, `prompts/list`, `prompts/get`, and `tools/call` for Pro plan holders, gated by server-side `verifyOwnerServingAllowance`.

---

## Live 11-Product Storefront & Companion Repositories

All 11 active ActionBridge Labs & Yibai Studio products can be previewed at **[`/showcase`](https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/showcase)** and verified directly via **[`/claim`](https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/claim)**:

| Product | Details & Promo Code | Gumroad Link |
| :--- | :--- | :--- |
| **Pack 06 v6.0 — Production MCP OAuth 2.1 Server Kit (22 Templates / 66 Tools)** | 22 zero-dependency Node 22 + Cloudflare Worker MCP templates (Stripe, Notion, GitHub, Shopify, Postgres, Slack, Linear, HubSpot, Airtable, Jira, Zendesk, Supabase, Google Calendar, Salesforce, Discord, Sentry, AWS S3, Cloudflare Workers/KV, BigQuery, Gmail Read-Only Triage, mcp-schema-diff CI Guard, BibTeX Citation Auditor) — **$19 w/ `MCP19`** (reg. `$29`) | **[Get Pack 06 v6.0 ($19)](https://yibai4.gumroad.com/l/wzhtph)** |
| **48h Custom GPT / Gemini Gem → MCP Migration Sprint** | Done-for-you migration of 1 retired GPT/Gem into OAuth 2.1 Remote MCP + `SKILL.md` + RFC 9728 verification — **$149 fixed** | **[Book $149 Sprint](https://yibai4.gumroad.com/l/tzjabr)** |
| **ActionBridge Migration & BYOK Portal Pass** | Complete `SKILL.md`, `.mcp.json`, Cloudflare Worker OAuth 2.1 PKCE export + 1 permanent `/p/:slug` BYOK portal — **$29 one-time** | **[Get $29 Pass](https://yibai4.gumroad.com/l/axmezq)** |
| **All-Access Mega-Bundle v5.0 (Packs 01–06 — 22 MCP Templates / 66 Tools)** | All 6 downloadable kits in one archive: Pack 01–02 `v3.0`, Pack 03–05 `v2.0`, Pack 06 `v6.0` (22 MCP templates / 66 tools, 22/22 self-tests) — **$45 w/ `BUNDLE45`** (reg. `$59`) | **[Get Bundle v5.0 ($45)](https://yibai4.gumroad.com/l/hrtmnw)** |
| **Pack 01 v3.0 — STEM Visual Explainer Kit (10 Dual-Theme Scenes)** | 10 pure-Python 1080p physics & math scenes (`16:9` + `9:16`, Dark & Paper, incl. FDTD & Quantum Tunneling) — **$19 w/ `EARLY19`** (reg. `$29`) | **[Get Pack 01 v3.0 ($19)](https://yibai4.gumroad.com/l/zndgil)** |
| **Pack 02 v3.0 — AI Physics Referee SymPy Suite** | 8 SymPy verifiers (SSH, Haldane, Bloch/Lindblad CPTP, Mohr/Euler, Fresnel, QHO, WKB) + 9-check LaTeX referee & 10-check arXiv preflight — **$24 one-time** | **[Get Pack 02 v3.0 ($24)](https://yibai4.gumroad.com/l/lekie)** |
| **Pack 03 v2.0 — Visual Algorithms & Quantum Wave Suite (7 Scenes)** | 7 pure-NumPy scripts: 2D DCT, RANDU vs. Xoshiro256** FFT, 180° shutter, Bloch phasors, 2.5D parallax, thin-lens polygonal bokeh PSF & neural saddle escape — **$14 w/ `ALGO14`** (reg. `$19`) | **[Get Pack 03 v2.0 ($14)](https://yibai4.gumroad.com/l/nvhfdx)** |
| **Pack 04 v2.0 — AP/IB/Olympiad Math & Physics Kit (6 Workbooks)** | 6 Spring 2027 editable `.tex` workbooks (100/100 LaTeX Referee verified), compiled study PDFs, rubrics & zero-TeXLive Python plotters — **$14 w/ `CALC14`** (reg. `$19`) | **[Get Pack 04 v2.0 ($14)](https://yibai4.gumroad.com/l/evgdqu)** |
| **Pack 05 v2.0 — 100+ Animation Dual-Theme PPTX Pack (232 Anims)** | Ivory Editorial + Obsidian Neon Cinema 10-slide motion decks (116 native F5 animations/deck, 9 Morph transitions) — **$9 w/ `DECK9`** (reg. `$15`) | **[Get Pack 05 v2.0 ($9)](https://yibai4.gumroad.com/l/gngmvv)** |
| **Free Python STEM & OAuth 2.1 MCP Starter Pack v4.0** | 8-scene Google Colab sampler, offline LaTeX & `SKILL.md` quickstarts, 10-check MCP security & 8-check token-budget audits, RFC 9728 cheat sheet & promo codes — **$0+ (Pay what you want)** | **[Get Free Pack v4.0 ($0+)](https://yibai4.gumroad.com/l/adsbb)** |
| **48h Custom Equation-Driven STEM Animation** | Bespoke SymPy-verified 1080p reel (`16:9` and/or `9:16`): **$79 Starter** (15s) / **$149 Lecture Cut** (30–45s) | **[Commission Reel ($79/$149)](https://yibai4.gumroad.com/l/kodakm)** |

### Live Public Streamable HTTP MCP Server (`v2.2.0`)

Registered under **`io.github.yibai2175-ai/actionbridge-mcp`** (zero API key required):

```bash
claude mcp add --transport http actionbridge https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/mcp
```

Exposes **22** deterministic read-only tools: `diagnose_openapi_mcp_migration`, `convert_gpt_prompt_to_skill_md`, **`convert_mcp_stdio_to_http`**, **`simulate_mcp_transport_error`**, **`analyze_mcp_sse_migration`**, **`design_mcp_oauth_scopes`**, **`advise_mcp_client_registration`**, **`score_mcp_readiness`**, `audit_rfc9728_config`, `generate_rfc9728_prm_bundle`, **`inspect_mcp_jwt_pkce`**, `audit_mcp_http_headers`, `audit_mcp_tool_security`, `scan_mcp_tool_poisoning`, `audit_mcp_token_budget`, `diagnose_mcp_client_config`, **`diff_mcp_tool_schemas`**, `generate_mcp_migration_plan`, `audit_physics_latex`, `autofix_physics_latex`, `audit_si_units_latex`, and **`audit_bibtex_citations`**. See [`server.json`](server.json), [`glama.json`](glama.json), and [`.mcp.json`](.mcp.json).

### Companion Open-Source Repositories (18 MIT Repos)

- **ActionBridge MCP Workbench & 22-Tool Server (`v2.2.0`):** [`yibai2175-ai/actionbridge-mcp`](https://github.com/yibai2175-ai/actionbridge-mcp)
- **MCP 10-Check Security & Tool-Poisoning Audit CLI (`v1.0.0`):** [`yibai2175-ai/mcp-security-audit`](https://github.com/yibai2175-ai/mcp-security-audit)
- **OpenAPI 3.x → Zod/TypeScript MCP CLI & Action (`v1.0.0`):** [`yibai2175-ai/openapi-to-mcp-ts`](https://github.com/yibai2175-ai/openapi-to-mcp-ts)
- **Custom GPT / Gemini Gem → `SKILL.md` Converter CLI (`v1.0.0`):** [`yibai2175-ai/custom-gpt-to-skill-md`](https://github.com/yibai2175-ai/custom-gpt-to-skill-md)
- **RFC 9728 & OAuth 2.1 Remote MCP Probe CLI & GitHub Action:** [`yibai2175-ai/mcp-rfc9728-probe`](https://github.com/yibai2175-ai/mcp-rfc9728-probe)
- **OAuth 2.1 + RFC 9728 MCP Starter (Node 22 & CF Workers, Live HN Reader):** [`yibai2175-ai/mcp-oauth21-starter`](https://github.com/yibai2175-ai/mcp-oauth21-starter)
- **9-Check 3-State Physics LaTeX Referee CLI & GitHub Action:** [`yibai2175-ai/physics-latex-referee`](https://github.com/yibai2175-ai/physics-latex-referee)
- **SymPy Symbolic Physics Verifier CLI & GitHub Action (`v1.0.0`):** [`yibai2175-ai/sympy-physics-verifier`](https://github.com/yibai2175-ai/sympy-physics-verifier)
- **Pure-Python Physics & Math Animations (`v1.3.0`):** [`yibai2175-ai/python-stem-physics-animations`](https://github.com/yibai2175-ai/python-stem-physics-animations)
- **Visual Algorithms & 8×8 2D DCT Python Teasers (`v1.2.0`):** [`yibai2175-ai/visual-algorithms-python`](https://github.com/yibai2175-ai/visual-algorithms-python)

### Published Engineering Deep-Dives (Dev.to [@yibai2175](https://dev.to/yibai2175))

1. [Migrating Retired Custom GPTs and Gemini Gems to OAuth 2.1 Remote MCP Servers and BYOK Portals](https://dev.to/yibai2175/migrating-retired-custom-gpts-and-gemini-gems-to-oauth-21-remote-mcp-servers-and-byok-portals-2oc5)
2. [Broadcast-Grade Physics Animations in Pure Python Without TeXLive: Bloom, Computer Modern Equations, and Dark-to-Paper Splits](https://dev.to/yibai2175/broadcast-grade-physics-animations-in-pure-python-without-texlive-bloom-computer-modern-32p7)
3. [Catching LLM Physics Hallucinations with SymPy Symbolic Residuals and Deterministic LaTeX Linting](https://dev.to/yibai2175/catching-llm-physics-hallucinations-with-sympy-symbolic-residuals-and-deterministic-latex-linting-3oaa)
4. [JPEG 64-Wave 2D DCT, PRNG Spectral Artifacts, and 180-Degree Shutter Motion Blur from Scratch in NumPy](https://dev.to/yibai2175/jpeg-64-wave-2d-dct-prng-spectral-artifacts-and-180-degree-shutter-motion-blur-from-scratch-in-41om)
5. [Building a 6-Model Browser Physics Lab and Zero-Key Remote MCP Server for Scientific Auditing](https://dev.to/yibai2175/building-a-6-model-browser-physics-lab-and-zero-key-remote-mcp-server-for-scientific-auditing-2379)
6. [Elliptic Curve Group Law and the Hofstadter Butterfly Fractal Spectrum in Pure Python](https://dev.to/yibai2175/elliptic-curve-group-law-and-the-hofstadter-butterfly-fractal-spectrum-in-pure-python-39nn)
7. [Physically Based Thin-Lens Bokeh and 5-Layer 2.5D Volumetric Parallax from Scratch in NumPy](https://dev.to/yibai2175/physically-based-thin-lens-bokeh-and-5-layer-25d-volumetric-parallax-from-scratch-in-numpy-ln)

---

## Local Development

Copy the Firebase config template before running the full web workbench locally (`firebase-applet-config.json` is gitignored so real project API keys are never committed):

```bash
cp firebase-applet-config.example.json firebase-applet-config.json
# Fill in your Firebase Web App credentials inside firebase-applet-config.json

npm install
npm run build   # Bundles src/client.js -> public/client.bundle.js via Bun
npm run lint    # Runs node bin/actionbridge-lint.mjs --self-test
node lib/latex-audit.mjs --self-test
npm start       # Starts Express server (127.0.0.1:8080 locally, 0.0.0.0:$PORT on Cloud Run)
```

---

## Licensing & Support

- **Built by:** **ActionBridge Labs × Yibai Studio** (`yibai2175@gmail.com`)
- **Open-Source License:** [MIT License](LICENSE) for the CLI linter, LaTeX audit module, and starter templates.
- **Live Links:**
  - **Workbench:** https://actionbridge-mcp-hf3mflzhvq-de.a.run.app
  - **Interactive Lab v6.5:** https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/lab
  - **1080p Showcase:** https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/showcase
  - **Order Claim Vault:** https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/claim
  - **SEO & GEO Hub (135 routes):** https://yibai2175-ai.github.io/guides/
  - **AI Discovery (`/llms.txt`):** https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/llms.txt
