// Each check is tested on a throwaway git repo: one case that must pass, one that must fail.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { findRetiredTerms, parseRetiredTerms } from '../checks/retired-terms.mjs';
import { findEnvExampleProblems } from '../checks/env-example.mjs';
import { findDocDuplicates } from '../checks/doc-duplicates.mjs';
import { findKeyAccountProblems } from '../checks/key-account.mjs';
import { findStyleProblemsInText } from '../checks/writing-style.mjs';
import { findBriefProblems, findFacingProblems, parseBriefInputs, parsePlayerFacing } from '../checks/agent-brief.mjs';
import { findWebExposureProblems, isBlocking } from '../checks/web-exposure.mjs';

test('writing style: flags em dashes and "it\'s not X, it\'s Y", allows plain contrast', () => {
  const text = [
    'Clean code — always.',
    "It's not a game, it's a simulation.",
    "Universities aren't dead, but many are dying.",
    "It's fast, and it's free.",
    'No "it\'s not X, it\'s Y" in copy.',
  ].join('\n');
  const problems = findStyleProblemsInText(text);
  assert.deepEqual(problems.map((problem) => problem.line), [1, 2]);
});

function makeRepo(files) {
  const rootDir = mkdtempSync(join(tmpdir(), 'standards-'));
  execFileSync('git', ['init', '-q'], { cwd: rootDir });
  for (const [relativePath, content] of Object.entries(files)) {
    mkdirSync(dirname(join(rootDir, relativePath)), { recursive: true });
    writeFileSync(join(rootDir, relativePath), content);
  }
  execFileSync('git', ['add', '-A'], { cwd: rootDir });
  return rootDir;
}

test('retired terms: parses term, reason and date', () => {
  const entries = parseRetiredTerms('# comment\nold slogan | brand rule | 2026-11-13\nOldname|renamed|2026-10-30\n');
  assert.deepEqual(entries.map((entry) => entry.term), ['old slogan', 'Oldname']);
  assert.equal(entries[0].reason, 'brand rule');
});

test('retired terms: flags a retired term with file and line', () => {
  const rootDir = makeRepo({
    'retired-terms.txt': 'old slogan | brand rule | 2026-11-13\n',
    'src/page.html': '<h1>Welcome</h1>\n<p>Old Slogan games</p>\n',
  });
  const findings = findRetiredTerms(rootDir);
  assert.equal(findings.length, 1);
  assert.match(findings[0], /^src\/page\.html:2 /);
});

test('retired terms: respects word edges and the terms file itself', () => {
  const rootDir = makeRepo({
    'retired-terms.txt': 'X | platform retired | 2026-11-01\n',
    'notes.md': 'Max uses Xbox and the X-axis.\n',
  });
  // "X-axis" is a whole word X, so it is flagged; "Max" and "Xbox" are not.
  const findings = findRetiredTerms(rootDir);
  assert.equal(findings.length, 1);
  assert.match(findings[0], /notes\.md:1/);
});

test('retired terms: a missing terms file fails', () => {
  const rootDir = makeRepo({ 'a.md': 'hello\n' });
  assert.equal(findRetiredTerms(rootDir).length, 1);
});

test('env example: passes when every variable read is listed', () => {
  const rootDir = makeRepo({
    '.env.example': 'STRIPE_SECRET_KEY=\nSITE_URL=<https://example.com>\n',
    'api/pay.js': 'const key = process.env.STRIPE_SECRET_KEY; const url = process.env.SITE_URL; const mode = process.env.NODE_ENV;\n',
  });
  assert.deepEqual(findEnvExampleProblems(rootDir), []);
});

test('env example: flags an unlisted variable and a real value', () => {
  const rootDir = makeRepo({
    '.env.example': 'RESEND_API_KEY=re_live_123\n',
    'api/mail.js': 'const key = process.env.RESEND_API_KEY;\nconst hook = process.env["WEBHOOK_SECRET"];\n',
  });
  const findings = findEnvExampleProblems(rootDir);
  assert.equal(findings.length, 2);
  assert.ok(findings.some((finding) => finding.startsWith('api/mail.js:2 reads WEBHOOK_SECRET')));
  assert.ok(findings.some((finding) => finding.includes('gives RESEND_API_KEY a value')));
});

test('doc duplicates: flags the same block in two files, ignores short lines', () => {
  const block = 'Hardcoded or default secrets, keys in front-end code, debug mode left on. Secrets live only in the host secret store. Scan for them on every change, and never print them.';
  const rootDir = makeRepo({
    'coder.md': `# Coder\n\n- ${block}\n\nShort line.\n`,
    'reviewer.md': `# Reviewer\n\n${block.toUpperCase()}\n\nShort line.\n`,
  });
  const findings = findDocDuplicates(rootDir);
  assert.equal(findings.length, 1);
  assert.match(findings[0], /repeats coder\.md:3/);
});

test('key account: unknown service and missing key both fail, no network needed', async () => {
  const rootDir = makeRepo({
    'standards.config.json': JSON.stringify({ accounts: { stripe: { accountId: 'acct_expected' }, mailchimp: {} } }),
  });
  const findings = await findKeyAccountProblems(rootDir, {});
  assert.ok(findings.some((finding) => finding.includes('STRIPE_SECRET_KEY is not set')));
  assert.ok(findings.some((finding) => finding.startsWith('mailchimp: no check exists')));
});

test('key account: Supabase URL for the wrong project fails before any network call', async () => {
  const rootDir = makeRepo({
    'standards.config.json': JSON.stringify({ accounts: { supabase: { projectRef: 'expectedprojectref000' } } }),
  });
  const findings = await findKeyAccountProblems(rootDir, { SUPABASE_URL: 'https://otherprojectref00000.supabase.co' });
  assert.equal(findings.length, 1);
  assert.match(findings[0], /expected expectedprojectref000/);
});

test('agent brief: passes when every input exists and the stop rule is there', () => {
  const brief = '# Brief\n\n## Player-facing\nno : database only\n\n## Inputs\n- `docs/specs/a.md` : the spec\n- /abs/b.md\n\n## Stop rule\nThe agent stops and reports.\n';
  assert.deepEqual(parseBriefInputs(brief), ['docs/specs/a.md', '/abs/b.md']);
  const opened = [];
  const problems = findBriefProblems(brief, { baseDir: '/repo', fileExists: (path) => { opened.push(path); return true; } });
  assert.deepEqual(problems, []);
  assert.deepEqual(opened, ['/repo/docs/specs/a.md', '/abs/b.md']);
});

test('agent brief: flags a missing input, a missing Inputs section, an empty one and a missing stop rule', () => {
  const missing = findBriefProblems('## Player-facing\nno : database only\n\n## Inputs\n- docs/specs/gone.md\n\nThe agent stops and reports.\n', { baseDir: '/repo', fileExists: () => false });
  assert.equal(missing.length, 1);
  assert.match(missing[0], /docs\/specs\/gone\.md/);
  assert.match(findBriefProblems('Just build it. Stop and report if stuck.', { fileExists: () => true })[0], /No "## Inputs" section/);
  assert.match(findBriefProblems('## Inputs\n\n## Job\nStop and report.', { fileExists: () => true })[0], /is empty/);
  const noStop = findBriefProblems('## Player-facing\nno : database only\n\n## Inputs\n- none\n', { fileExists: () => false });
  assert.equal(noStop.length, 1);
  assert.match(noStop[0], /No stop rule/);
});

const FACING_YES = [
  '## Player-facing', 'yes', '',
  '## Job', 'Load the frontend-design skill. Words go through brand-voice. A fresh agent does the design review with ui-review.', '',
  '## Inputs', '- docs/specs/a.md', '- docs/design-refs/sign-in/reference.md', '',
  '## Stop rule', 'The agent stops and reports.',
].join('\n');

test('agent brief (R40): a player-facing brief with references, both skills and a design review passes', () => {
  assert.deepEqual(findBriefProblems(FACING_YES, { baseDir: '/repo', fileExists: () => true }), []);
  assert.deepEqual(parsePlayerFacing(FACING_YES), { answer: 'yes', reason: '' });
});

test('agent brief (R40): a player-facing brief is refused for each missing part', () => {
  const run = (text) => findBriefProblems(text, { baseDir: '/repo', fileExists: () => true });
  assert.match(run(FACING_YES.replace('- docs/design-refs/sign-in/reference.md', '- docs/specs/b.md')).join('|'), /reference screens/);
  assert.match(run(FACING_YES.replace('Load the frontend-design skill. ', '').replace(' with ui-review', '')).join('|'), /design skill/);
  assert.match(run(FACING_YES.replace('Words go through brand-voice. ', '')).join('|'), /writing skill/);
  assert.match(run(FACING_YES.replace('does the design review with', 'looks at it with')).join('|'), /design review/);
  assert.deepEqual(run(FACING_YES.replace('Words go through brand-voice.', 'No wording change.')), []);
});

test('agent brief (R40): the declaration is required, and "no" needs a reason', () => {
  const base = '## Inputs\n- none\n\nThe agent stops and reports.\n';
  assert.match(findBriefProblems(base, { fileExists: () => true })[0], /No "## Player-facing" section/);
  assert.match(findBriefProblems('## Player-facing\nno\n\n' + base, { fileExists: () => true })[0], /without a reason/);
  assert.match(findBriefProblems('## Player-facing\nmaybe\n\n' + base, { fileExists: () => true })[0], /must start with/);
  assert.deepEqual(findBriefProblems('## Player-facing\nno : migration only\n\n' + base, { fileExists: () => true }), []);
  assert.deepEqual(findFacingProblems('## Player-facing\n- yes\n', ['x/design-refs/a.md']).length, 3);
});

function ruleIds(problems) {
  return problems.map((problem) => problem.match(/\b(W\d\d|MO\d\d)\b/)[1]).sort();
}

const webExposureCases = [
  // [rule, file, bad line, near-miss good line]
  ['W17', 'next.config.js', 'module.exports = { productionBrowserSourceMaps: true }', 'module.exports = { productionBrowserSourceMaps: false }'],
  ['W07', 'app/layout.html', '<script src="https://cdn.polyfill.io/v3/polyfill.min.js"></script>', '<script src="/vendor/polyfills.js" integrity="sha384-x"></script>'],
  ['W10', 'lib/auth.ts', "const key = process.env.JWT_SECRET ?? 'dev'", "const maxTokens = process.env.MAX_TOKENS ?? '1000'"],
  ['W10', 'lib/keys.ts', "const key = process.env.STRIPE_API_KEY || 'x'", "const prefix = process.env.CACHE_KEY_PREFIX ?? 'app:'"],
  ['W10', 'lib/public.ts', "const key = process.env.SUPABASE_SERVICE_KEY ?? ''", "const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''"],
  ['W21', 'server/login.js', 'pg.query(`SELECT id FROM users WHERE name = \'${name}\'`)', 'sql`SELECT id FROM users WHERE id = ${id}`'],
  ['W21', 'server/raw.ts', 'db.run(`DELETE FROM carts WHERE id = ${id}`)', 'const label = `Please select an item from ${list}`'],
  ['MO08', 'styles/menu.css', '.menu { transform: scale(0); }', '.menu { transform: scale(0.95); }'],
  ['MO21', 'styles/panel.css', '.panel { transition: height 300ms ease-out; }', '.panel { transition: border-left-color 200ms ease-out; height: 40px; }'],
  ['MO01', 'styles/toast.css', '.toast { transition: opacity 200ms ease-in; }', '.toast { transition: transform 250ms ease-in-out; }'],
];

for (const [ruleId, file, badLine, goodLine] of webExposureCases) {
  test(`web exposure ${ruleId}: flags "${badLine.slice(0, 40)}" and passes its near miss`, () => {
    assert.deepEqual(ruleIds(findWebExposureProblems(makeRepo({ [file]: `${badLine}\n` }))), [ruleId]);
    assert.deepEqual(findWebExposureProblems(makeRepo({ [file]: `${goodLine}\n` })), []);
  });
}

test('web exposure: reports the right line number', () => {
  const problems = findWebExposureProblems(makeRepo({ 'styles/a.css': '.a {}\n.b { transform: scale(0); }\n' }));
  assert.deepEqual(problems, ['styles/a.css:2 MO08 scale(0) entrance; start at scale(0.95) with opacity']);
});

test('web exposure: motion rules run on stylesheets only, not on scripts or markup', () => {
  const rootDir = makeRepo({
    'src/Card.tsx': '<div className="absolute transition-opacity duration-200 top-0 left-0" />\n',
    'src/panel.js': "const style = { transition: 'opacity 200ms ease-out', height: 40 }\n",
  });
  assert.deepEqual(findWebExposureProblems(rootDir), []);
});

test('web exposure: skips minified files, source maps and very long lines', () => {
  const longLine = `const x = \`${'a.select(b);'.repeat(400)} SELECT id FROM t WHERE id = \${id}\``;
  const rootDir = makeRepo({
    'vendor/bootstrap.min.css': '.a { transform: scale(0); transition: height 1s ease-in; }\n',
    'styles/one-line.css': `.a { transform: scale(0); }${' .b { color: red; }'.repeat(120)}\n`,
    'src/big.js': `${longLine}\n`,
  });
  assert.deepEqual(findWebExposureProblems(rootDir), []);
});

test('web exposure: ignore prefixes and rule switches come from standards.config.json', () => {
  const files = {
    'fixtures/bad.css': '.a { transform: scale(0); }\n',
    'styles/toast.css': '.toast { transition: opacity 200ms ease-in; }\n',
  };
  const emptyPrefixOnly = makeRepo({ ...files, 'standards.config.json': JSON.stringify({ webExposure: { ignore: [''] } }) });
  assert.deepEqual(ruleIds(findWebExposureProblems(emptyPrefixOnly)), ['MO01', 'MO08']);
  const config = { webExposure: { ignore: ['fixtures/', ''], rules: { MO01: 'off: design system uses ease-in on exits' } } };
  const rootDir = makeRepo({ ...files, 'standards.config.json': JSON.stringify(config) });
  assert.deepEqual(findWebExposureProblems(rootDir), []);
  const noConfig = makeRepo(files);
  assert.deepEqual(ruleIds(findWebExposureProblems(noConfig)), ['MO01', 'MO08']);
});

test('web exposure: report-only unless the project sets blocking', () => {
  assert.equal(isBlocking(makeRepo({ 'a.css': '\n' })), false);
  assert.equal(isBlocking(makeRepo({ 'standards.config.json': '{"webExposure":{"blocking":true}}' })), true);
});
