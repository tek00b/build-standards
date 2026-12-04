# Routing: where a lesson goes

Read this after any study (a video, a list, a talk, a paper, a post-mortem) to decide where each lesson lives and who picks it up. One lesson, one home. Skills read these files, so a change here reaches every skill that reads the file, with no skill edit.

## How a lesson becomes a rule

1. **Triage the source.** A list of named items: read the final list only. Items that show values, before and after, or code: full teardown (frames and audio). A talk or paper: read in full.
2. **Diff against what we have.** Each item is one of: covered (name the rule ID), gap, too basic, wrong. Only gaps move on.
3. **Check the gap at a primary source** (OWASP, MDN, web.dev, Apple, Android, a standard or the tool's own docs). A gap with only one source is tagged `guess`; two independent sources or our own project result make it `practitioner` or `code`.
4. **File it** in the home from the table below, with an ID, when it applies and a test. Raw notes go to the owner's research library, never here.
5. **Route it.** The table names the skills that read that file; they pick it up on their next run. The pull request lists the affected skills. The test-loop rule (decisions.md D22) decides when they re-run their frozen test cases; a change to a skill's own steps always gets that skill's Gate 0 test first.
6. **Re-check.** A change projects should act on gets a page in `rechecks/`.
7. **Review.** A fresh reviewer and a fix check before merge, like any change.

## Homes and who reads them

Which skills read which file: from a scan of each skill's text on Dec 4, 2026. Re-scan when skills change. A skill that names an ID range (for example W01 to W21) must be updated when the range grows; prefer "every W item" in skill text.

| Topic | Home | Skills that read it |
|---|---|---|
| Rules every build follows | core-rules.md | coder, code-reviewer, build-studio and every project build skill |
| Security, web attacks, shipped clients | judgment/security.md | coder, code-reviewer, build-studio, ltt-build-studio; should also: ltt-security-review, soi-build-studio |
| Screens, labels, tips, interaction details | judgment/interface.md | coder, code-reviewer, build-studio; should also: learning-design-studio, game-design-studio (they read this repo but not this file), marketplace-design-studio, soi-build-studio |
| Motion and animation | judgment/motion.md | coder, code-reviewer, build-studio (through interface.md); should also: feature-clip-studio, taste-reel-maker, ltt-dev-update, video-making |
| Data shape, events, social graph | judgment/data-design.md | coder, code-reviewer, build-studio |
| Code craft, naming, structure | judgment/code-craft.md | coder, code-reviewer |
| Mistakes AI makes when coding | judgment/common-ai-mistakes.md | coder, code-reviewer |
| Reviews and grading | judgment/review.md | code-reviewer, build-studio |
| Privacy, consent, deletion | judgment/privacy-and-consent.md | coder, code-reviewer, build-studio |
| Deploys, backups, monitoring | judgment/operations.md | coder, code-reviewer, build-studio |
| Game design craft | the game-design-studio skill's own rules (not here yet) | game-design-studio, learning-design-studio, ltt-new-game |
| Brand, naming, writing voice | the brand and writing skills' own rules | brand-identity-studio, world-class-naming, brand-line-studio, social-media-studio |

"Should also" means the skill does not read this repo yet; it gets a pointer after its own Gate 0 baseline. Update this table whenever a skill starts or stops reading a file.

## What does not belong here

Research notes and transcripts (owner's research library); `library/` keeps only the source scorecard and reference pages that rules cite. Project specs (each project's repo). Brand files (owner's brand assets). Game design and brand craft stay in their own skills until a rule is shared by code.
