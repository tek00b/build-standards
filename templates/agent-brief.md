# Agent brief: <job in a few words>

Copy this file, fill it in, then run `node checks/agent-brief.mjs <this file> <repo folder>` before launching the agent (R12). Launch only when it prints `agent-brief: ok`.

## Job
One paragraph: what to build or check, and what done means.

## Player-facing
`yes` if the work touches a page or any words a person reads; otherwise `no : <reason>` (R40). A yes needs: real reference screens saved under a `design-refs/` folder and listed in Inputs, the design skill the agent loads (frontend-design to build, ui-review to review), the writing skill for the words (or "no wording change"), and who does the design review of the rendered page.

## Inputs
Every doc the agent must read, as a file path it can open. One per line. Write the doc to disk first if it lives somewhere the agent cannot reach.
- docs/specs/<spec file>.md

## Where to work
The folder, the branch, and whether the agent may write or only read.

## Never
What the agent must not touch (merges, deploys, migrations, payments, secrets, brand).

## Stop rule
If an input cannot be opened, or the brief disagrees with what the code shows, the agent stops and reports. It never builds from a guess.

## Report
What to send back: what is built and what is not, files touched, test and render results with real numbers, differences from the spec, open questions.
