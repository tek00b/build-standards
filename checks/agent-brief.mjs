#!/usr/bin/env node
// Preflight for an agent brief (R12, R40): every input the brief names must be a file the agent can open,
// the brief must carry the stop rule, and it must say whether the work touches a page or words a person
// reads. A "yes" must carry the design references, a design skill, a writing skill and a design review
// (R40: the rule was written down three times and still skipped; a check cannot be skipped). Run it
// before launching any agent:
//   node checks/agent-brief.mjs path/to/brief.md [base directory for relative paths]
import { existsSync, readFileSync } from 'node:fs';
import { isAbsolute, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const INPUTS_HEADING = /^##\s+inputs\b/i;
const ANY_HEADING = /^#{1,6}\s/;
const STOP_RULE = /stops? and reports?/i;
const FACING_HEADING = /^##\s+player-facing\b/i;
const DESIGN_REFS = /(^|\/)design-refs\//;
const DESIGN_SKILL = /\b(frontend-design|ui-review|ui-design-review|design-critique|swiftui-review)\b/i;
const WRITING_SKILL = /\b(brand-voice|brand-line|ux-copy|ux-writing)\b|no wording change/i;
const DESIGN_REVIEW = /design review/i;

// The answer under "## Player-facing": "yes", or "no : <reason>". Null when the section is missing.
export function parsePlayerFacing(briefText) {
  const lines = briefText.split('\n');
  const start = lines.findIndex((line) => FACING_HEADING.test(line));
  if (start === -1) return null;
  for (const line of lines.slice(start + 1)) {
    if (ANY_HEADING.test(line)) break;
    const text = line.replace(/^\s*[-*]\s+/, '').trim();
    if (!text) continue;
    const [answer, ...reason] = text.split(' : ');
    return { answer: answer.trim().toLowerCase(), reason: reason.join(' : ').trim() };
  }
  return { answer: '', reason: '' };
}

// R40. Problems with the player-facing declaration, as plain strings.
export function findFacingProblems(briefText, inputs) {
  const facing = parsePlayerFacing(briefText);
  if (facing === null) {
    return ['No "## Player-facing" section. Write "yes" if the work touches a page or words a person reads, or "no : <reason>".'];
  }
  if (facing.answer === 'yes') {
    const problems = [];
    if (!(inputs ?? []).some((input) => DESIGN_REFS.test(input))) {
      problems.push('Player-facing work needs real reference screens as an input (a file under a design-refs/ folder).');
    }
    if (!DESIGN_SKILL.test(briefText)) problems.push('Player-facing work must name the design skill the agent loads (for example frontend-design or ui-review).');
    if (!WRITING_SKILL.test(briefText)) problems.push('Player-facing work must name the writing skill for its words (for example brand-voice), or say "no wording change".');
    if (!DESIGN_REVIEW.test(briefText)) problems.push('Player-facing work must say who does the design review of the rendered page.');
    return problems;
  }
  if (facing.answer === 'no') {
    if (!facing.reason) return ['"## Player-facing" says no without a reason. Write "no : <reason>".'];
    return [];
  }
  return ['"## Player-facing" must start with "yes" or "no : <reason>".'];
}

// The paths listed under "## Inputs", one per bullet. Backticks and a trailing note after " : " are allowed.
export function parseBriefInputs(briefText) {
  const lines = briefText.split('\n');
  const start = lines.findIndex((line) => INPUTS_HEADING.test(line));
  if (start === -1) return null;
  const inputs = [];
  for (const line of lines.slice(start + 1)) {
    if (ANY_HEADING.test(line)) break;
    const bullet = line.match(/^\s*[-*]\s+(.*)$/);
    if (!bullet) continue;
    const path = bullet[1].split(' : ')[0].replaceAll('`', '').trim();
    if (path) inputs.push(path);
  }
  return inputs;
}

// Problems as plain strings. An empty list means the brief may launch.
export function findBriefProblems(briefText, { baseDir = process.cwd(), fileExists = existsSync } = {}) {
  const problems = [];
  const inputs = parseBriefInputs(briefText);
  if (inputs === null) {
    problems.push('No "## Inputs" section. List every doc the agent must read as a file path, or write "- none".');
  } else if (inputs.length === 0) {
    problems.push('"## Inputs" is empty. List each file path, or write "- none".');
  } else {
    for (const input of inputs) {
      if (input.toLowerCase() === 'none') continue;
      const fullPath = isAbsolute(input) ? input : resolve(baseDir, input);
      if (!fileExists(fullPath)) problems.push(`Input is not a file the agent can open: ${input}`);
    }
  }
  problems.push(...findFacingProblems(briefText, inputs));
  if (!STOP_RULE.test(briefText)) {
    problems.push('No stop rule. Say that an agent who cannot open an input stops and reports, and never builds from a guess.');
  }
  return problems;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const [briefPath, baseDir] = process.argv.slice(2);
  if (!briefPath) {
    console.error('Usage: node checks/agent-brief.mjs <brief.md> [base directory]');
    process.exit(2);
  }
  const problems = findBriefProblems(readFileSync(briefPath, 'utf8'), { baseDir: baseDir ?? process.cwd() });
  if (problems.length === 0) {
    console.log('agent-brief: ok');
    process.exit(0);
  }
  for (const problem of problems) console.error(`agent-brief: ${problem}`);
  process.exit(1);
}
