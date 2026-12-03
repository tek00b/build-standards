# Re-check: motion and web attacks (Dec 3, 2026)

What changed in these standards, and how each project checks its own work against it: code, screens, designs and videos. Any project agent can run this with only the project's files and this repo.

## What changed

- New `standards/judgment/motion.md` (MO00 to MO24): the default for every animation, read before general knowledge.
- `standards/judgment/security.md`: "Clients are readable" and the web attack checklist W01 to W21.
- `standards/judgment/common-ai-mistakes.md`: #23 default AI motion, #24 sanitizing instead of parameterizing, #25 trusting the client.
- New check `checks/web-exposure.mjs`, part of `checks/run-all.mjs`, so the shared CI runs it on every project.

Research behind it: Research Library (Google Drive), "Web - UI motion and web attack teardown - 2026-12-03".

## How to re-check a project (one pass, in order)

1. **Machine pass.** From the project root: `node <build-standards>/checks/web-exposure.mjs .` Sort each finding: real (fix it) or a test fixture or vendored file (add to `webExposure.ignore` in `standards.config.json`, with a one-line reason).
2. **Web edge.** Walk W01 to W21 in security.md for every endpoint, server action, database function, deploy script, page head and config file. One line per item: finding, clean, or not applicable. Start with W01 (middleware-only auth), W04 (client-set prices), W02 and W17 (repo, secrets or source maps public), W11 (single-use races), W21 (string-built SQL).
3. **Shipped clients.** Read every client bundle, desktop app and add-on as an attacker would ("Clients are readable"). No keys, answer keys, premium content or price decisions on the client. Do not decompile anything we don't own.
4. **Screens.** For each screen that animates, check MO01 to MO14 and MO21 to MO22 first, then the rest. Note anything the project's design system sets differently; the design system wins where it speaks.
5. **Designs and specs.** For any design file, Figma frame, Claude Design or Canva piece that specifies interaction (menus, sheets, toggles, transitions), check its motion notes against motion.md and add the MO values where they are missing.
6. **Videos and motion graphics.** For promo clips, reels and demos that show our UI or animate objects: UI shown on screen should move the way the real product does (MO01 to MO14); objects travelling across frame use ease-in-out and a gentle arc (MO02, MO11); swaps overlap with no blank beat (MO15). These are a starting point for video, not tested rules there yet; log what works.
7. **Report.** One list per project: each finding with where it is (file:line, frame or timestamp), severity, the fix, and effort (S, M, L), then counts. Propose changes; don't ship them. Money, auth, security and production changes follow the project's approval rules.

## Status by project

The owner keeps the per-project status table privately (Drive, "Handoff - Re-check every project for motion and web attacks - 2026-12-03"). Each project updates its row there when its pass is done: date and finding count.

## Turning the check on

`web-exposure` reports without failing CI. When a project's pass is done and its real findings are fixed, set `"webExposure": { "blocking": true }` in its `standards.config.json`. A rule its design system overrides can be switched off by ID with a reason: `"rules": { "MO01": "off: reason" }`.
