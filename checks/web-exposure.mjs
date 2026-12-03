#!/usr/bin/env node
// Rules W07, W10, W17, W21 (judgment/security.md) and MO01, MO08, MO21 (judgment/motion.md):
// the patterns a machine can spot before a reviewer reads anything.
// Code files only. A project can skip paths with "webExposure": { "ignore": [...] } in standards.config.json.
import { listTrackedFiles, readText, readProjectConfig, isIgnored, report } from './lib/files.mjs';

const CODE_FILE = /\.(m?js|cjs|jsx|ts|tsx|css|scss|html|vue|svelte)$/i;
const STYLE_FILE = /\.(css|scss|html|vue|svelte|jsx|tsx)$/i;

const LINE_RULES = [
  { id: 'W17', test: /productionBrowserSourceMaps\s*:\s*true/, message: 'public source maps ship readable source' },
  { id: 'W07', test: /cdn\.polyfill\.io|polyfill\.io\//i, message: 'polyfill.io script (compromised CDN); remove or self-host with integrity' },
  {
    id: 'W10',
    test: /process\.env\.[A-Z0-9_]*(SECRET|KEY|TOKEN|PASSWORD)[A-Z0-9_]*\s*(\?\?|\|\|)\s*['"`]/,
    message: 'secret falls back to a default value; refuse to start instead',
  },
  {
    id: 'W21',
    test: /`[^`]*\b(SELECT|INSERT|UPDATE|DELETE)\b[^`]*\b(FROM|INTO|SET|WHERE|ORDER BY)\b[^`]*\$\{[^`]*`/i,
    message: 'SQL built with a template string; use parameters ($1) and an allowlist for identifiers',
  },
];

const STYLE_RULES = [
  { id: 'MO08', test: /scale\(\s*0\s*\)/, message: 'scale(0) entrance; start at scale(0.95) with opacity' },
  { id: 'MO21', test: /transition[^;]*\b(width|height|top|left)\b/, message: 'animates a layout property; use transform and opacity' },
  { id: 'MO01', test: /transition[^;]*\bease-in\b(?!-out)/, message: 'ease-in on a transition; entrances and exits use ease-out' },
];

export function findWebExposureProblems(rootDir) {
  const config = readProjectConfig(rootDir);
  const ignored = config.webExposure?.ignore ?? [];
  const findings = [];
  for (const relativePath of listTrackedFiles(rootDir)) {
    if (!CODE_FILE.test(relativePath) || isIgnored(relativePath, ignored)) continue;
    const rules = STYLE_FILE.test(relativePath) ? [...LINE_RULES, ...STYLE_RULES] : LINE_RULES;
    readText(rootDir, relativePath)
      .split('\n')
      .forEach((line, index) => {
        for (const rule of rules) {
          if (rule.test.test(line)) findings.push(`${relativePath}:${index + 1} ${rule.id} ${rule.message}`);
        }
      });
  }
  return findings;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.exit(report('web-exposure', findWebExposureProblems(process.argv[2] ?? process.cwd())));
}
