#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { diagnoseMigration, generateExportBundle } from '../lib/diagnose.mjs';

const SAMPLE_SPEC = JSON.stringify({
  openapi: '3.1.0',
  info: { title: 'SaaS CRM Deal Desk GPT', version: '1.0.0' },
  servers: [{ url: 'https://api.example-crm.com/v1' }],
  components: {
    securitySchemes: {
      ApiKeyAuth: { type: 'apiKey', in: 'header', name: 'X-API-Key' }
    }
  },
  paths: {
    '/deals/{dealId}': {
      get: {
        operationId: 'getDealStatus',
        summary: 'Fetch deal pipeline status by ID',
        parameters: [{ name: 'dealId', in: 'path', required: true, schema: { type: 'string' } }]
      },
      delete: {
        summary: 'Archive or delete a deal record',
        parameters: [{ name: 'dealId', in: 'path', required: true, schema: { type: 'string' } }]
      }
    }
  }
}, null, 2);

const REF_SPEC = JSON.stringify({
  openapi: '3.1.0',
  info: { title: 'Commerce Refunds Assistant', version: '1.0.0' },
  servers: [{ url: 'https://api.example-shop.com/v2' }],
  components: {
    securitySchemes: {
      ShopToken: { type: 'apiKey', in: 'header', name: 'X-Shopify-Access-Token' }
    },
    parameters: {
      OrderId: {
        name: 'orderId',
        in: 'path',
        required: true,
        description: 'Unique order identifier',
        schema: { type: 'string' }
      }
    },
    schemas: {
      BaseAudit: {
        type: 'object',
        required: ['reason'],
        properties: {
          reason: { type: 'string', description: 'Refund justification code' }
        }
      },
      RefundPayload: {
        allOf: [
          { $ref: '#/components/schemas/BaseAudit' },
          {
            type: 'object',
            required: ['amountUsd'],
            properties: {
              amountUsd: { type: 'number', description: 'Refund amount in USD' }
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
    '/orders/{orderId}/refund': {
      post: {
        operationId: 'issueOrderRefund',
        summary: 'Issue a partial or full refund for an order',
        parameters: [{ $ref: '#/components/parameters/OrderId' }],
        requestBody: { $ref: '#/components/requestBodies/RefundBody' }
      }
    }
  }
}, null, 2);

function printUsage() {
  console.log(`ActionBridge CLI v1.4.0 — 2026 Custom GPT & Gemini Gem -> MCP / SKILL.md Linter

Usage:
  npx actionbridge-lint <openapi.json|openapi.yaml> [--title "My Assistant"] [--json] [--export-dir ./bundle]
  node bin/actionbridge-lint.mjs --self-test

Hosted OAuth 2.1 Worker Exporter & BYOK Client Portals:
  https://actionbridge-mcp-hf3mflzhvq-de.a.run.app`);
}

function writeExportDir(outDir, bundle) {
  const absOut = path.resolve(outDir);
  for (const [relPath, content] of Object.entries(bundle.files)) {
    const dest = path.join(absOut, relPath);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, content, 'utf8');
  }
  return Object.keys(bundle.files).length;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    printUsage();
    process.exit(0);
  }

  if (args.includes('--self-test')) {
    const res = diagnoseMigration({
      title: 'SaaS CRM Deal Desk GPT',
      sourceType: 'custom_gpt',
      systemPrompt: 'Help account executives look up deal status and summarize next steps.',
      openapiRaw: SAMPLE_SPEC,
      legacyLink: 'https://chatgpt.com/g/g-demo-deal-desk'
    });
    const probeCheck = res?.checks?.find((c) => c.id === 'RFC9728_CANONICAL_PROBE');
    if (
      !res ||
      res.toolCount !== 2 ||
      res.checks.length !== 9 ||
      !probeCheck ||
      probeCheck.status !== 'PASS' ||
      !res.skillMd.includes('name: saas-crm-deal-desk-gpt')
    ) {
      console.error('Self-test (SAMPLE_SPEC) failed:', res);
      process.exit(1);
    }

    const driftRes = diagnoseMigration({
      title: 'Trailing Slash Probe Test',
      sourceType: 'custom_gpt',
      systemPrompt: 'Probe canonical RFC 9728 alignment.',
      openapiRaw: SAMPLE_SPEC,
      mcpEndpoint: 'https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/mcp/'
    });
    const driftProbe = driftRes?.checks?.find((c) => c.id === 'RFC9728_CANONICAL_PROBE');
    if (!driftProbe || driftProbe.status !== 'WARN' || driftProbe.severity !== 'warning') {
      console.error('Self-test (RFC9728 trailing-slash probe) failed:', driftProbe);
      process.exit(1);
    }

    const refRes = diagnoseMigration({
      title: 'Commerce Refunds Assistant',
      sourceType: 'custom_gpt',
      systemPrompt: 'Verify order details before issuing refunds.',
      openapiRaw: REF_SPEC
    });
    const refundTool = refRes.tools[0];
    const props = refundTool?.inputSchema?.properties || {};
    if (
      refRes.toolCount !== 1 ||
      refRes.checks.length !== 9 ||
      refRes.resolvedRefs !== 6 ||
      !props.orderId ||
      !props.reason ||
      !props.amountUsd ||
      refRes.upstreamAuth?.mode !== 'header' ||
      refRes.upstreamAuth?.name !== 'X-Shopify-Access-Token'
    ) {
      console.error('Self-test (REF_SPEC) failed:', JSON.stringify(refRes, null, 2));
      process.exit(1);
    }

    const bundle = generateExportBundle({
      bridge: refRes,
      baseServiceUrl: 'https://actionbridge-mcp-hf3mflzhvq-de.a.run.app/'
    });
    const workerTs = bundle.files['cloudflare-worker/src/index.ts'] || '';
    const nodeMjs = bundle.files['node-server/server.mjs'] || '';
    const fileCount = Object.keys(bundle.files || {}).length;
    if (
      fileCount !== 9 ||
      bundle.mcpEndpoint.endsWith('/') ||
      !nodeMjs.includes('X-Shopify-Access-Token') ||
      !workerTs.includes('X-Shopify-Access-Token') ||
      !workerTs.includes('WWW-Authenticate') ||
      !workerTs.includes('Bearer resource_metadata=') ||
      !workerTs.includes('/.well-known/oauth-protected-resource') ||
      !workerTs.includes('401') ||
      !nodeMjs.includes('WWW-Authenticate') ||
      !nodeMjs.includes('Bearer resource_metadata=') ||
      !nodeMjs.includes('/.well-known/oauth-protected-resource') ||
      !nodeMjs.includes('401')
    ) {
      console.error('Self-test (9-file bundle / RFC9728) failed. Count:', fileCount, Object.keys(bundle.files || {}));
      process.exit(1);
    }

    console.log(
      `[PASS] Self-test OK: score=${res.score}/100, tools=${res.toolCount}, checks=${res.checks.length}, refProps=${Object.keys(props).join(',')}, refsResolved=${refRes.resolvedRefs}, bundleFiles=${fileCount}, rfc9728=PASS(worker+node 401 WWW-Authenticate)`
    );
    process.exit(0);
  }

  const exportIdx = args.indexOf('--export-dir');
  const exportDir = exportIdx !== -1 && args[exportIdx + 1] ? args[exportIdx + 1] : '';
  const titleIdx = args.indexOf('--title');
  const title = titleIdx !== -1 && args[titleIdx + 1] ? args[titleIdx + 1] : '';

  const skipIdx = new Set();
  if (exportIdx !== -1) { skipIdx.add(exportIdx); skipIdx.add(exportIdx + 1); }
  if (titleIdx !== -1) { skipIdx.add(titleIdx); skipIdx.add(titleIdx + 1); }
  const filePath = args.find((a, idx) => !a.startsWith('-') && !skipIdx.has(idx));

  if (!filePath || !fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath || '(none)'}`);
    process.exit(1);
  }
  const raw = fs.readFileSync(filePath, 'utf8');
  const report = diagnoseMigration({ title, sourceType: 'custom_gpt', systemPrompt: '', openapiRaw: raw });

  if (exportDir) {
    const bundle = generateExportBundle({
      bridge: report,
      baseServiceUrl: 'https://actionbridge-mcp-hf3mflzhvq-de.a.run.app'
    });
    const written = writeExportDir(exportDir, bundle);
    if (!args.includes('--json')) {
      console.log(`[OK] Exported ${written} bundle file(s) to ${path.resolve(exportDir)}`);
    }
  }

  if (args.includes('--json')) {
    console.log(JSON.stringify(report, null, 2));
    process.exit(0);
  }

  console.log(`\nActionBridge Diagnostic Report — ${report.title}`);
  console.log(`Readiness Score: ${report.score}/100 | Extracted MCP Tools: ${report.toolCount} | Refs Resolved: ${report.resolvedRefs}\n`);
  for (const c of report.checks) {
    console.log(`[${c.severity.toUpperCase()}] ${c.title}\n  -> ${c.detail}\n  Fix: ${c.fix}\n`);
  }
  console.log('--- SKILL.md Preview (First 14 lines) ---');
  console.log(report.skillPreviewLines);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
