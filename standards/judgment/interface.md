# Interface

How screens should look and behave. R30 to R32 in core-rules.md are the floor.

Evidence: the owner's stated preference (`requirement`), a project's tested layout lessons (`code`), and the WCAG 2.2 success criteria named below (published standard).

## Buttons and labels

- One to three words, verb first where it is an action: "Save", "Join trip", "Add stop".
- An icon beside the label when it helps scanning. Icons never stand alone on actions that change data.
- One primary button per view. Secondary actions are quieter (outline or text).
- Touch targets at least 44 by 44 points (Apple's guidance). WCAG 2.2 sets 24 by 24 as the floor (2.5.8).
- Test the longest label in every language and state at 320 and 390 px wide. A long label must never push the page sideways.

## Longer explanations: tips that work everywhere

A hover-only tooltip fails on phones and keyboards. Use a small info button (a toggletip) next to the label:

- Opens on hover, on tap, and on keyboard focus plus Enter or Space.
- Stays open while the pointer is over it; closes on Escape, on tap outside, or on a second tap. This meets WCAG 1.4.13 (content on hover or focus: dismissible, hoverable, persistent).
- The tip text is in the page for screen readers (`aria-describedby` or a live region), not only in a title attribute.
- Short: one or two sentences. If it needs more, it belongs on its own screen.
- Opening a tip never shifts the layout. It floats over content.

## Clean, Apple-style visuals

- System font stack (`-apple-system, BlinkMacSystemFont, "Segoe UI", ...`) unless the project has a brand font.
- Generous whitespace, an 8-point spacing scale, one accent color, and plain backgrounds.
- Hierarchy through size and weight, not boxes and borders.
- Motion follows motion.md (MO00 to MO24). Read it before any animation. Movement is off when `prefers-reduced-motion` is set (MO22).
- Dark mode reads every color from tokens, never hardcoded.

## Interaction details

The small things that make an app feel fast and trustworthy. Each has an ID, when it applies and a test. Source: a 20-item list by murphmaxxing (TikTok, Nov 2026), each item checked against platform guidance (web.dev, MDN, Apple and Android developer docs) on Dec 4, 2026. Tag: `practitioner` unless marked.

**Loading and waiting**
- **UI01 Skeletons, not spinners, for content that has a known shape.** Gray blocks in the final layout, so nothing jumps when data lands. Spinners only for actions with no layout (a button working). Test: throttle the network; the layout does not move when content arrives (CLS 0).
- **UI02 Image placeholders.** Every image reserves its space (`width` and `height` or `aspect-ratio`) and shows a blurred or dominant-color placeholder (BlurHash or similar) until it loads. Test: slow network, no layout shift.
- **UI03 Stale-while-revalidate.** Show the last data at once, refresh in the background, update in place. Never blank a screen the person has seen before. Test: reopen a screen offline or slow; it shows the last data with a quiet "updating" state.
- **UI04 Prefetch the likely next screen** (links in view, the next step of a flow) when it is cheap. Never prefetch paid calls or anything that writes.

**Acting and undoing**
- **UI05 Optimistic updates for safe, reversible actions** (like, save, reorder, toggle). Roll back with a clear message if the server refuses. **Never** for money, bookings, sends, deletions of other people's data or anything whose failure the person must know about first. Test: make the server fail; the UI reverts and says so.
- **UI06 Undo instead of "Are you sure?"** for actions that can be reversed: a toast with Undo, then commit. Confirmation dialogs only for actions that cannot be undone. The toast is announced (`role="status"`), its Undo button is reachable by keyboard, and its timer pauses while hovered or focused and lasts at least 5 seconds; where possible, the undone item also stays recoverable from a list (WCAG 2.2.1 timing). Test: delete, then Undo by mouse and by keyboard; the item returns intact.
- **UI07 Every write a person can repeat carries an idempotency key** (double tap, retry, flaky network). Same idea as R24 (record the event ID once) and W11 (single use in one atomic step). Test: submit twice fast; one record.

**Speed for frequent users** (desktop tools and dashboards, not player-facing games unless asked)
- **UI08 Command menu** (Cmd or Ctrl + K, the common convention; it replaces the browser's search-bar shortcut only while focus is inside the app) to search and run any action, for tools with many screens or actions.
- **UI09 Shortcut hints** next to menu items and in tooltips, so people learn them. Never override screen-reader shortcuts or browser shortcuts other than the UI08 key.

**Phones**
- **UI10 Safe-area insets.** Fixed headers, footers, sheets and buttons respect `env(safe-area-inset-*)` with `viewport-fit=cover`. Test: iPhone with a notch and home bar; nothing sits under them.
- **UI11 One-time code autofill.** OTP fields are one input with `type="text"`, `inputmode="numeric"`, `autocomplete="one-time-code"`; the SMS ends with `@domain #code`. Never six separate boxes; they break autofill and paste. Source: web.dev SMS OTP form guide.
- **UI12 Predictive back on Android.** Native Android apps opt in (`android:enableOnBackInvokedCallback`) and handle back with the current APIs so the back preview works. Web apps: the browser back button always works and never loses form input.
- **UI13 Sheets dismiss by swipe** as well as by a button and Escape. Dragging follows motion.md MO18 and MO19.
- **UI14 Hit areas.** The touch target rule above applies to icon buttons too: pad the hit area (padding or a pseudo-element) when the visible icon is smaller.

**Menus**
- **UI15 Safe triangle on submenus.** Moving the pointer diagonally toward an open submenu does not close it (hover-intent triangle or a short delay). Test: move diagonally across the parent list into the submenu; it stays open.

**Type and shape**
- **UI16 Tabular numbers** (`font-variant-numeric: tabular-nums`) for anything that changes or lines up: prices, timers, scores, tables, counters.
- **UI17 Balanced headlines** (`text-wrap: balance`) on headings and short captions; `text-wrap: pretty` on body text as an extra where supported (not in Firefox; browsers that lack it ignore it safely). `balance` is widely supported (Chrome 114, Firefox 121, Safari 17.5).
- **UI18 Continuous corners as an upgrade only.** `corner-shape: squircle` works in Chrome and Edge 139+ and has not shipped in stable Safari or Firefox (Dec 2026). Use it inside `@supports (corner-shape: squircle)` over a normal `border-radius`; never rely on it. Tag: `guess` until Safari ships it.

**Covered elsewhere:** view transitions (motion.md MO17), interruptible animations (MO24).

## Things that must never happen

- Something a person taps moves the page.
- A label gives the answer away before it is chosen.
- Text only in color. Pair color with an icon or word.
- Inline styles or scripts under a strict CSP. Use classes.

## Checks

axe at 1280 and 390 px with zero violations (R32), render screenshots at both widths, and a planned lint for label length (three words) on button elements.
