# Gaps

Areas the source projects had not covered well, and where the guidance now lives. Each project tracks its own status privately.

| Gap | Guidance |
|---|---|
| Social-network data design | judgment/data-design.md |
| Privacy page, unsubscribe, data deletion | judgment/privacy-and-consent.md |
| Backups and restore tests | judgment/operations.md |
| Error monitoring | judgment/operations.md |
| Performance budgets | R39, judgment/operations.md |
| CI, dependency audit, secret scanning of Git history | standards.yml |
| Product-level tests (render, accessibility) | R32 |
| Spend caps on paid platforms | judgment/operations.md |
| Reviewer measurement | measure/review-misses.md |

## Open items from PR #5 review (Dec 3, 2026)

Owner: the Build Standards chat. Revisit when the first project finishes its motion and web-attack recheck.

| Item | What is missing |
|---|---|
| web-exposure misses (S2) | SQL and env fallbacks split across lines, `+` concatenated SQL, `process.env['X']`, `import.meta.env`, `Deno.env.get`, Vite and webpack source map settings, tracked `.map` files, `animation:` ease-in, `scale(0, 0)`. Plan: scan whole file text for W10 and W21 and share the env-read patterns with env-example.mjs (R01). |
| No per-line waiver (S3) | Comments and prose that name a banned pattern are flagged. Plan: strip comments or support a `standards-ignore <ID>: reason` marker. |
| Core rule wiring (S11) | No core rule lists web-exposure in its Check column, and motion has no core rule. Plan: add web-exposure to R02 and R20, and add a motion core rule once a project has tested MO rules. |
