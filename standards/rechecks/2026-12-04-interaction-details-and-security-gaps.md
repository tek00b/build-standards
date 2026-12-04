# Re-check: interaction details and security gaps (Dec 4, 2026)

## What changed

- `standards/judgment/interface.md`: new "Interaction details" section, UI01 to UI18 (skeletons, placeholders, stale-while-revalidate, optimistic updates with a money ban, undo toasts, OTP autofill, safe areas, safe triangle, tabular numbers, balanced headlines and more).
- `standards/judgment/security.md`: W22 security headers, W23 debug off in production, W24 unused packages, W25 password storage.
- New `standards/routing.md`: where each lesson goes and which skills read it.

## How to re-check a project

1. **Web edge:** W22 (run MDN HTTP Observatory on the live URL), W23 (force an error on the live site), W24 (knip, pinned as a dev dependency), W25 (find any password column or hash call).
2. **Screens:** walk UI01 to UI18 for every screen that loads data, takes a code, or shows numbers. Highest value first: UI05 (any optimistic update near money, bookings or sends must go), UI11 (OTP fields), UI10 (phones), UI01 and UI02 (layout jumps).
3. **Report:** findings with file:line, severity, fix and effort (S, M, L). Propose, don't ship; money, auth and production changes follow the project's approval rules.

Each project records its pass (date and finding count) in the owner's private handoff doc "Handoff - Re-check every project for motion and web attacks - 2026-12-03", in a Dec 4 section.
