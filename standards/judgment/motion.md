# Motion

The default for every animation in every project. Read this before using general knowledge, a library default or an AI's first guess. A project design system may set its own values; where it says nothing, these apply. Game feel (juice, deals, celebrations) adds the game skills' rules on top.

Sources: (A) a 20-rule before/after reel by charles.unemployed (TikTok, read Dec 3, 2026, every demo caption checked frame by frame); (B) Emil Kowalski's design-engineering guides as packaged in the audit-suite skills (web-animation-design, emil-design-engineering, make-interfaces-feel-better); (C) our own game-design-studio and learning-design-studio feel rules.
- Two sources agree (`practitioner`, use as rules): MO01, MO02, MO03, MO04, MO05, MO06, MO08, MO09, MO12, MO14.
- One source (`guess`, use as the default and log what happens): MO00 (B), MO07, MO10, MO11, MO13, MO15 to MO20 (A).
- Long-standing web practice, in both A and B and in browser performance guidance (`practitioner`): MO21 to MO24.
- Source letters per two-source rule: MO01 to MO05, MO08, MO09, MO12, MO14 (A, B); MO06 (A, C). Promote each when a project tests it or a second source agrees. Research note: Research Library, "Web - UI motion and web attack teardown - 2026-12-03".

## First, should it move at all?

- **MO00 Frequency.** Anything a person triggers 100+ times a day, from the keyboard, or by hover on a busy element gets no animation, or a near-instant one. Motion is for entrances, exits, state changes that need continuity, and feedback. Product UI stays fast; marketing pages may run longer.

## Curves

- **MO01 Ease-out for anything entering or leaving.** Fast start, soft landing. Never `ease-in` (it feels laggy at the moment of the tap) and never `linear` for UI, except constant motion such as a spinner or a progress bar.
- **MO02 Ease-in-out for things already on screen that move** (a toggle knob, a slider thumb, a card sliding to a new slot).
- **MO03 No spring bounce or overshoot on everyday UI** (menus, tabs, toggles, dialogs). Springs are for drag, momentum and gestures a person may interrupt; there, keep bounce at 0.1 to 0.3.

## Timing

- **MO04 Dropdowns, popovers and tooltips: 150 to 250 ms.** Micro feedback 100 to 150 ms; modals and drawers 200 to 300 ms. Nothing in product UI over 300 ms.
- **MO05 Exits about 20% shorter than entrances** (250 ms in, 200 ms out).
- **MO06 Stagger list rows about 30 ms apart** (20 to 50). 100 ms+ makes the list feel slow.
- **MO07 Things that move together settle a beat apart.** A badge or detail trails its parent by about 50 ms instead of stopping in lockstep.

## Origin and direction

- **MO08 Popovers start at scale 0.95 with opacity 0, never scale(0).** Nothing in the real world appears from a point.
- **MO09 Grow from the trigger, not the center.** Set `transform-origin` at the button that opened it (Radix and similar expose a CSS variable for this).
- **MO10 Exit back toward the trigger**, never a fade into the center of the screen.
- **MO11 Objects travelling across the screen follow a gentle arc** (about 32 px of bow), not a ruler-straight line.

## Feedback

- **MO12 Press feedback: scale 0.97 on press, about 100 to 150 ms.** Every tappable button.
- **MO13 Confirm success with one short pulse** next to the success label. Once, never a loop.

## State changes

- **MO14 Crossfade swapped icons with scale, opacity and a little blur** (under 2 px), never a hard replace.
- **MO15 New state enters while the old one leaves.** No out, blank beat, in.
- **MO16 Reveals and color changes use masks or clip-path** (clip the content, mask the text) instead of fading whole blocks.
- **MO17 One object, one identity.** When a card expands into a detail view, the same element grows (shared layout ID, View Transitions name or FLIP), never a second element replacing it.

## Direct manipulation

- **MO18 Never tween while held.** During a drag the object tracks the pointer exactly; animate only after release.
- **MO19 Rubber-band past the edge.** Dragging beyond a boundary meets growing resistance and springs back, never a hard stop.
- **MO20 Moving knobs may stretch about 12% along their path**, keeping their area, and settle round at rest.

## Always

- **MO21** Never animate layout properties (`width`, `height`, `top`, `left`, margins, padding). `transform`, `opacity`, `filter`, `clip-path`, masks and color are fine.
- **MO22** `prefers-reduced-motion: reduce` turns movement off or into a plain fade that says the same thing.
- **MO23** Durations and curves are tokens (`--duration-popover-in`, `--ease-out-quint`), never literals scattered in components.
- **MO24** Animations can be interrupted: a second tap mid-animation reverses from where it is (CSS transitions or springs, not keyframes that restart).

## Checks

`checks/web-exposure.mjs` flags MO01 (`ease-in` transitions), MO08 (`scale(0)`) and MO21 (`width`, `height`, `top`, `left` in a transition) in stylesheets. It is report-only until a project turns on blocking, and a project's design system can switch a rule off by ID in `standards.config.json` with a reason. Review hunts AI mistake #23 for everything else. Planned: flag a stylesheet with transitions but no `prefers-reduced-motion` block (MO22).
