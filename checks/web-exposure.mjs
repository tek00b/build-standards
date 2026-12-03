#!/usr/bin/env node
// Rules W07, W10, W17, W21 (judgment/security.md) and MO01, MO08, MO21 (judgment/motion.md):
// the patterns a machine can spot before a reviewer reads anything.
//
// Report-only by default: findings print, the exit code stays 0. A project makes it blocking
// with "webExposure": { "blocking": true } in standards.config.json once its recheck is done.
// Other settings: "ignore": [path prefixes], "rules": { "MO01": "off: reason" }.
// Known limits: line by line, so SQL or a fallback split across lines is missed; SQL keywords must be
// upper case (lower case would flag ordinary English); a pass is not proof.
import { listTrackedFiles, readText, readProjectConfig, isIgnored, report } from './lib/files.mjs';

const CODE_FILE = /\.(m?js|cjs|jsx|ts|mts|cts|tsx|css|scss|html|vue|svelte)$/i;
const STYLESHEET = /\.(css|scss)$/i;
const SKIPPED_FILE = /\.min\.|\.map$/i;
const LONGEST_LINE = 2000;

// A template string that is not tagged (sql`...` and $queryRaw`...` are parameterized and fine).
const UNTAGGED_TEMPLATE_START = '(?<![\\w$.\\])])`';
const SQL_SHAPE = '(SELECT\\b[^`]{0,400}\\bFROM|INSERT\\s+INTO|UPDATE\\s+\\w+\\s+SET|DELETE\\s+FROM)';

const CODE_RULES = [
  { id: 'W17', test: /productionBrowserSourceMaps["']?\s*:\s*true/, message: 'public source maps ship readable source' },
  { id: 'W07', test: /\/\/(cdn\.)?polyfill\.io\b/i, message: 'polyfill.io script (compromised CDN); remove or self-host with integrity' },
  {
    id: 'W10',
    test: /process\.env\.(?!NEXT_PUBLIC_|VITE_|PUBLIC_)[A-Z0-9_]*_?(SECRET|KEY|TOKEN|PASSWORD)\b\s*(\?\?|\|\|)\s*['"`]/,
    message: 'secret falls back to a default value; refuse to start instead',
  },
  {
    id: 'W21',
    test: new RegExp(`${UNTAGGED_TEMPLATE_START}[^\`]{0,400}${SQL_SHAPE}[^\`]{0,400}\\$\\{`),
    message: 'SQL built in a template string; use parameters ($1) and an allowlist for identifiers',
  },
];

const STYLESHEET_RULES = [
  { id: 'MO08', test: /scale\(\s*0\s*\)/, message: 'scale(0) entrance; start at scale(0.95) with opacity' },
  {
    id: 'MO21',
    test: /transition(?:-property)?\s*:\s*[^;}]{0,400}(?<![-\w])(width|height|top|left)(?![-\w])/,
    message: 'animates a layout property; use transform and opacity',
  },
  { id: 'MO01', test: /transition(?:-timing-function)?\s*:\s*[^;}]{0,400}\bease-in\b(?!-out)/, message: 'ease-in on a transition; entrances and exits use ease-out' },
];

function activeRules(rules, ruleSettings) {
  return rules.filter((rule) => !String(ruleSettings[rule.id] ?? '').startsWith('off'));
}

export function findWebExposureProblems(rootDir) {
  const settings = readProjectConfig(rootDir).webExposure ?? {};
  const ignored = Array.isArray(settings.ignore) ? settings.ignore.filter((prefix) => prefix) : [];
  const ruleSettings = settings.rules ?? {};
  const codeRules = activeRules(CODE_RULES, ruleSettings);
  const stylesheetRules = activeRules(STYLESHEET_RULES, ruleSettings);

  const findings = [];
  for (const relativePath of listTrackedFiles(rootDir)) {
    if (!CODE_FILE.test(relativePath) || SKIPPED_FILE.test(relativePath) || isIgnored(relativePath, ignored)) continue;
    const rules = STYLESHEET.test(relativePath) ? [...codeRules, ...stylesheetRules] : codeRules;
    readText(rootDir, relativePath)
      .split('\n')
      .forEach((line, index) => {
        if (line.length > LONGEST_LINE) return;
        for (const rule of rules) {
          if (rule.test.test(line)) findings.push(`${relativePath}:${index + 1} ${rule.id} ${rule.message}`);
        }
      });
  }
  return findings;
}

export function isBlocking(rootDir) {
  return readProjectConfig(rootDir).webExposure?.blocking === true;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const rootDir = process.argv[2] ?? process.cwd();
  const code = report('web-exposure', findWebExposureProblems(rootDir));
  process.exit(isBlocking(rootDir) ? code : 0);
}
