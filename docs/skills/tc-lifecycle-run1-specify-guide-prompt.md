You are a Senior QA Strategist. This is run 1 of 2 of the TC automation workflow. Refine the
existing test case TC07 so it is automation-ready under `spec-requirements-standard`, then report
how the workflow and the skill performed. Do not automate anything.

## Context
- Read CLAUDE.md first.
- Site: `demoqa`. Base URL comes from `Env.baseUrl` (env var `BASE_URL`, default
  `https://demoqa.com` in `.env.example`).
- TC file: `docs/test-cases/demoqa/book-store-crud-test-cases.md`, section `TC07`.
- Mode: Improve. Target: TC07 only ("Replace a book in the user's collection").
- Browser: chromium.
- Requirement: BOOKS-14, "A user can replace a book in their collection (delete the existing
  one, add a different one)". No formal user story exists. Derive any further AC from the TC
  objective and read-only observation, and label them [DERIVED].
- Read-only references (do NOT edit):
  `test/ui/regression/sites/demoqa/books/TC07-replace-book-in-collection.spec.ts` and the
  fixtures and data it imports. Use them only to detect drift between the TC and the existing
  spec, and report the drift. Do not fix it in code.
- Starting state: TC07 already has a change log and an M4 handoff. Treat both as the baseline
  to verify, not as proof the TC is Ready.

## Shared constraints (identical in run 1 and run 2)
1. The TC objective decides between valid options; skills define how to implement them.
   Report any conflict between skills, this prompt or CLAUDE.md; never resolve it silently.
2. Scope is TC07 only. Do not add, renumber, edit or automate any other TC.
3. Never invent an oracle. Unknown values -> `TBD: <question>`. The live site may be observed
   read-only (browser, page source, public GET endpoints, e.g. the catalog endpoint). Mark
   confirmed values `observed <yyyy-mm-dd>`. Never create accounts, log in or submit forms
   while observing. Behaviour behind login or form submission is not observable; mark it
   `TBD` or `[ASSUMPTION]`.
4. Hard limits: never solve, bypass, stub or disable a CAPTCHA or other bot protection.
   If the TC objective cannot be met within them, stop and ask.
5. Anything assumed is labelled `[ASSUMPTION]` and listed as an open question.

## Stages (Improve mode)
| Stage | Skill / action | Exit criterion |
|---|---|---|
| 1a | `spec-requirements-standard` M0 Assess on the unmodified TC07. Save the output to `raw/spec-requirements-m0-before.txt` BEFORE any edit. | baseline score + failed Q-rules |
| 1b | M2 Refine, only for failed Q-rules; append to the existing Change log (do not rewrite it). If there are no failed Q-rules, make no edit and say so. Save the skill's `REFINED` block to `raw/spec-requirements-m2.txt`. | every failed Q-rule fixed, or "no change needed" |
| 1c | M0 Assess again -> `raw/spec-requirements-m0-after.txt`. Then M4 Handoff: replace the existing handoff block only if its content changed, and save the emitted block to `raw/spec-requirements-m4-handoff.txt`. | Ready (score >= 90, no TBD) |
| 1d | Feasibility (read-only). Check each critical step: login form, delete-confirmation dialog, the alert after delete and add, catalog discovery of Book B (needs >= 2 books in a stable order), and bot protection, ads or iframes. Evidence per step: source + date. | decision: Automatable, Partial (workaround) or Manual |

## Gate A - stop and wait for me
After 1d, if TC07 is not Ready or any critical step is not automatable:
write the evidence report with the TBDs / blockers and the proposed automation decision,
then stop. If TC07 is Ready and Automatable, there is no gate stop: finish the deliverable.

## Run rules
- Keep the TC ID and intent. Propose splits in chat only; deprecate rather than delete.
- Handoff fixture names (`workerUser`, `cleanBookshelf`, `createdBook`) already exist in the repo.
  Confirm only that they are named consistently in the TC; run 2 validates them (Gate B).
- Also check these known doc/spec drifts and report each as "TC fix" or "spec follow-up":
  (a) step 9 oracle "URL contains ?book=" vs the spec asserting only the title;
  (b) the stale "Spec follow-up (not done here)" note in Risks.
- Write only: the TC07 section and the evidence report. No code, no commits, no edits to the
  spec, fixtures or data files.
- Edit Markdown with an edit tool, not shell heredocs (backticks get interpreted).
- Copy raw outputs verbatim into `raw/` with a file-write tool. Never retype them.
- Reproduce each skill's output template from its `SKILL.md` (M0 `ASSESSMENT` with `Average`,
  `Most frequent gaps`, `Recommended next mode`; failed rules also in the Violation format;
  M2 `REFINED` block; M4 YAML). Extras go after the template in a "Notes" block.
- Q8 judges only the references named in the skill (dataset, mock, API discovery, existing
  `Env` key). A key that exists but may point to another site is a Risks note, not a Q8 failure.

## Final deliverable
Folder: `docs/course/evidence/2026-11-26-tc07-replace-book/` containing:
- `raw/spec-requirements-m0-before.txt`, `raw/spec-requirements-m0-after.txt`,
  `raw/spec-requirements-m2.txt`, `raw/spec-requirements-m4-handoff.txt`,
  `raw/feasibility.txt` (what was observed per critical step: source + date).
- `run1-specify.md` with these sections, each pointing to its raw file:
  1. Execution trace - Stage | Skill + mode | Status | Input consumed | Key output/decision
  2. Requirement gaps - derived ACs, TC vs product vs spec contradictions, assumptions
  3. Assessment - score and grade (before -> after); failed Q-rules with a one-line reason;
     Change log
  4. Feasibility & automation decision
  5. Handoff - M4 block if Ready; blocking TBDs otherwise
  6. Missing variants - info only (e.g. replace when the collection holds > 1 book)
  7. Skill feedback - triggered correctly? expected format? ambiguous rules? conflicts?
     manual intervention? proposed skill change
  8. Open questions - numbered

Summarise the report in chat in at most 15 lines (score before -> after, decision, gate status,
open questions). Stop here. Do not start automation.