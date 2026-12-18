#!/usr/bin/env node
import fs from 'node:fs';
import { diagnoseMigration } from '../lib/diagnose.mjs';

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

function printUsage() {
  console.log(`ActionBridge CLI — 2026 Custom GPT & Gemini Gem -> MCP / SKILL.md Linter

Usage:
  npx actionbridge-lint <openapi.json|openapi.yaml> [--title "My Assistant"] [--json]
  node bin/actionbridge-lint.mjs --self-test

Hosted OAuth 2.1 Worker Exporter & BYOK Client Portals:
  Run the live web workbench or visit ActionBridge Labs.`);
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
    if (!res || res.toolCount !== 2 || !res.skillMd.includes('name: saas-crm-deal-desk-gpt')) {
      console.error('Self-test failed:', res);
      process.exit(1);
    }
    console.log(`[PASS] Self-test OK: score=${res.score}/100, tools=${res.toolCount}, checks=${res.checks.length}`);
    process.exit(0);
  }

  const filePath = args.find((a) => !a.startsWith('-'));
  if (!filePath || !fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath || '(none)'}`);
    process.exit(1);
  }
  const titleIdx = args.indexOf('--title');
  const title = titleIdx !== -1 && args[titleIdx + 1] ? args[titleIdx + 1] : '';
  const raw = fs.readFileSync(filePath, 'utf8');
  const report = diagnoseMigration({ title, sourceType: 'custom_gpt', systemPrompt: '', openapiRaw: raw });

  if (args.includes('--json')) {
    console.log(JSON.stringify(report, null, 2));
    process.exit(0);
  }

  console.log(`\nActionBridge Diagnostic Report — ${report.title}`);
  console.log(`Readiness Score: ${report.score}/100 | Extracted MCP Tools: ${report.toolCount}\n`);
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
