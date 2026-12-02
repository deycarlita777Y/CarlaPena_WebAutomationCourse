# Guide Prompt 2 — TC Lifecycle: Automate (run 2 of 2) — TC07 / Chromium

**Purpose:** take TC07 from its M4 handoff block to a passing, verified Playwright test through
the full TC lifecycle (Arrange → Act → Assert → Run), with review gates, and generate the
evidence for the exercise. CI is out of scope.

**Input:** the TC file and evidence folder produced by
[Guide Prompt 1 — Specify](tc-lifecycle-run1-specify-guide-prompt.md).

## Values filled in for this repo

| Placeholder in the generic prompt | Value for TC07 | Why it is not the obvious value |
|---|---|---|
| `<site>` | `demoqa` | |
| `<BASE_URL env var>` | `BASE_URL` = `https://demoqa.com` | `.env.example` defaults to demoqa; still set it explicitly on every run so a local `.env` pointing elsewhere cannot leak in |
| `<feature>` | `book-store-crud` (TC file) · `books` (spec folder) | the TC file and the spec folder use different names |
| `<TC{N}, …>` | `TC07` | |
| `<REQ-ID>` | `BOOKS-14` | |
| `<browser>` | Chromium → `--project=demoqa` | project `chromium` has `testIgnore` for demoqa specs, so it would run 0 tests |
| `<suite>` | `regression` | |
| spec root | `test/` | the generic prompt says `tests/` |
| `<tc-or-feature>` | `2026-11-26-tc07-replace-book` | evidence folder already created by run 1 |

## Gates

| Gate | When | You decide |
|---|---|---|
| Preflight | before anything runs | the repo matches the prompt's assumptions |
| A | after Specify | TC not Ready → fix the TBDs first |
| B | after Arrange | files, fixtures and data strategy (reuse vs new) |
| L | before Page Object code | every NEEDED locator |
| C | before commit | diff and commit messages |
| Blocker | any stage | new automation decision when a hard limit blocks the objective |

Attach the generated evidence: `run2-automate.md`, `raw/` and `playwright-report/`.

---

## Prompt

````markdown
You are a Senior QA Automation Engineer specializing in Playwright, TypeScript, test reliability,
and automation framework architecture. This is run 2 of 2 of the TC automation workflow:
take TC07 from its M4 handoff block to a passing, verified Playwright test, and report how the
workflow and each skill performed. CI is out of scope. Do not touch any other TC.

## Context
- Read CLAUDE.md first. Then read the framework reference (`framework-reference` if it exists as
  a skill; otherwise `docs/agents/claude/skill-reference.md`). Site: `demoqa`.
- TC file: `docs/test-cases/demoqa/book-store-crud-test-cases.md`
- Target TC: `TC07` (Replace a book in the user's collection). The M4 handoff block at the end of
  that TC (run 1) is the contract.
- Requirement: `BOOKS-14` (AC as defined in TC07).
- Browser: Chromium. The demoqa specs are excluded from the `chromium` project
  (`testIgnore: DEMOQA_SPECS` in playwright.config.ts), so the Chromium run uses
  `--project=demoqa` (Desktop Chrome, Chromium engine, 90 s timeout). Never run other projects.
  Do not edit playwright.config.ts; if this mapping is a problem, report it.
- Environment: `BASE_URL` defaults to demoqa in `.env.example`. Every command must still set
  `BASE_URL=https://demoqa.com` explicitly (PowerShell: `$env:BASE_URL='https://demoqa.com'`).
- Spec: `test/ui/regression/sites/demoqa/books/TC07-replace-book-in-collection.spec.ts`
  (root is `test/`, not `tests/`). It ALREADY EXISTS, so this run is an audit and
  re-verification: check the spec against the handoff and the skills, fix only real
  deviations, and do not rewrite what already conforms. A stage with nothing to change is
  reported as "Executed — no change needed" with the evidence, not skipped.
- Evidence folder (created by run 1, reuse it): `docs/course/evidence/2026-11-26-tc07-replace-book/`

## Skills available in this repo (use only these names)
Stage names in the map below resolve to these real skills:
| Role | Skill |
|---|---|
| TC quality / handoff | `spec-requirements-standard` |
| Data, API setup/teardown | `spec-data-standard`, `api-setup-teardown-standard` |
| Locators and waits | `ui-locator-wait-standard` |
| Page Objects | `pom-architect` |
| Spec organisation, naming, imports, fixtures | `spec-standards`, `test-standards` |
| Test body quality / lifecycle | `spec-quality-lifecycle-standard` |
| Docs sync / architecture | `automation-architect` (Mode 5) |
| Git | `git-standards` |
If a rule in one skill conflicts with another skill, this prompt or CLAUDE.md, report it
under Skill feedback; never resolve it silently.

## Shared constraints (identical in run 1 and run 2)
1. The TC objective decides between valid options; skills define how to implement them.
2. Scope is TC07 only. Do not add, renumber, edit or automate any other TC.
3. Never invent an oracle. Unknown values → `TBD: <question>`. The live site may be observed
   read-only (browser, page source, public GET endpoints); confirmed values are marked
   `observed <date>`. Never create accounts or submit forms while observing.
4. Hard limits: never solve, bypass, stub or disable a CAPTCHA or other bot protection
   (an invisible reCAPTCHA frame loads on /books). If the TC objective cannot be met within
   them, stop and ask.
5. Anything assumed is labelled `[ASSUMPTION]` and listed as an open question.

## Known open items from run 1 (handle explicitly, do not hide)
- Step 9 oracle: URL query `search` = `{bookBIsbn}` (path `/books`). The spec asserts only the
  detail title and never the `?search=<isbn>` URL; `otherBookTitle()` returns only the title,
  so an ISBN helper is needed. Close this gap by extending the existing method/getter and
  adapting all callers (no parallel method), or report why it cannot be closed.
- The delete dialog (role `dialog`, name "Delete Book", button OK) and the two browser alerts
  are behind login and were not observed read-only; they rest on the 2026-11-25 DOM
  inspection (`docs/wiki/manual/notes-trigger-TC07-TC08-TaskModule8-9.md`). Mark them
  `[ASSUMPTION]` at Gate L unless re-observed without creating accounts.
- `{bookB}` and `{bookBIsbn}` come from API discovery (`BookController.getAll()`), never
  hardcoded. This needs ≥ 2 catalog books in a stable order.
- `git status` shows uncommitted changes from earlier work (`.env.example`, the TC file,
  `playwright.config.ts`, `src/fixtures/sites/demoqa.fixtures.ts`, `docs/course/evidence/`,
  prompt files). Do not revert them. At Gate C, commit only this workflow's files.

## Reuse before creating
- Inventory the existing Page Objects, API controllers/endpoints/models, fixtures
  (`workerUser`, `cleanBookshelf`, `createdBook`) and data factories (`buildWorkerUser`,
  `@data/sites/demoqa/books.data`) that TC07 uses, and list them at Gate B (reuse vs new).
- Never duplicate code: extend an existing method and adapt all of its callers instead of
  adding a parallel one; record every signature change in the changelog.
- Remove code that becomes unused during the run.

## Stage → skill map
| Stage | Skill / mode | Exit criterion |
|---|---|---|
| Preflight | no skill; read-only checks, no test run (see below) | all checks pass, or I decide |
| 0 Baseline | `npm run typecheck`; run the existing demoqa specs | baseline recorded; pre-existing failures noted, not fixed |
| 1 Specify | `spec-requirements-standard` M0 (+ M4 if the handoff is missing) | TC07 Ready (≥ 90, no TBD), handoff present |
| 2 Arrange | `spec-data-standard` M0–M3; `api-setup-teardown-standard` Add mode | data strategy per item; every created resource deleted after `use()` |
| 3a Locators | `ui-locator-wait-standard` M0 (read-only) + live DOM observation | locator inventory confirmed at Gate L |
| 3b Act | `pom-architect`; `ui-locator-wait-standard` M1–M5 | POs, getters, actions with the confirmed locators |
| 4 Assert | `spec-quality-lifecycle-standard` Enforce (spec exists; use Create only for a new spec); `spec-standards`; `test-standards`; `pom-architect`; `spec-data-standard` M4 | 0 violations |
| 5 Run | `spec-data-standard` M5; `ui-locator-wait-standard` M6 | HERMETIC · DETERMINISTIC |
| 6 Docs & Git | `automation-architect` Mode 5; `git-standards` | docs synced; commits prepared |
May be driven through `spec-quality-lifecycle-standard` Lifecycle mode; every stage is
still reported separately.

## Skill output format (applies to every skill run)
- Reproduce the output template defined in that skill's `SKILL.md` for the mode you run
  (header block, rule lines with the exact rule names, `Violation output format`, final summary
  line). Do not drop template lines; extras go after the template, in a "Notes" block.
- One raw file per skill run: `raw/skill-<skill>-<mode>.txt`. Never merge two skills into one
  file (e.g. `spec-standards`, `test-standards` and `pom-architect` get three files).
- Use only the rule's own severity; residual risks go in a note, not in an ad-hoc status.
- A rule may be `pass` only with evidence that was actually produced; otherwise `not verified`.
- If a skill's template does not fit (e.g. a level-4 `Blockers to level N+1`), say so in
  Skill feedback instead of altering the template.
- Stage 6 also writes `raw/skill-automation-architect-Mode5.txt` and
  `raw/skill-git-standards-Validate.txt` (read-only Validate; no commit before Gate C), even
  when the result is "no change needed".

## Preflight (before Stage 0; read-only, do not run tests)
Report each as OK / PROBLEM, then continue only if all are OK:
1. The spec file and the TC07 handoff block exist at the paths above.
2. `.claude/skills/` contains every skill in the table above.
3. The evidence folder exists and run 1's `run1-specify.md` is in it.
4. `git branch --show-current` and `git status --short` recorded; nothing is reverted.
5. The `demoqa` project exists in playwright.config.ts and matches the spec path
   (`[\\/]sites[\\/]demoqa[\\/]`).

## Gates — stop and wait for me
- Gate A (after Stage 1): TC07 not Ready → list its TBDs and stop.
- Gate B (after Stage 2): files to create/modify (one line each, reuse vs new), fixture
  names and scope, data strategy per item, and any conflict between the handoff and the skills.
- Gate L (after Stage 3a, before any Page Object code): locator inventory, one row per UI
  element the handoff steps touch or assert:
  `Step | Page | Element | Existing getter (reuse) or NEEDED | Proposed locator |
  Hierarchy level | Evidence (observed <date>) | Unique? (match count) | Wait / terminal state`.
  NEEDED first; CSS/XPath with its `// locator:` reason; unobservable elements marked `TBD`.
  Implement only after I confirm or replace each NEEDED locator. If every locator is already
  covered by an existing getter, still stop and show the table.
- Gate C (before commit): diff summary + Conventional Commit message(s).
- Blocker stop (any stage): if the first run shows that a hard limit blocks the
  objective's critical step, stop, classify it, and propose a new automation decision
  (e.g. Partial) — do not iterate around the limit.

## Run rules
- Each stage starts by quoting the concrete output it consumes from the previous stage.
- Assert only the oracles defined in the handoff; automate only the steps it marks
  automatable. Manual steps appear as a test annotation.
- Locators: only those confirmed at Gate L; a new or changed locator needs a new Gate L stop.
- Traceability: BOOKS-14 → TC07 → spec file name, describe block and test title.
- API: any 2xx is success (checked by the API client). The test body performs a UI login,
  so teardown must regenerate the API token before cleanup calls.
- Unique data: generated values stay unique under `--repeat-each` and parallel workers;
  a collision is a data bug, not flakiness. demoqa.com is a shared remote site, so use only
  the worker counts below.
- On failure: classify first (product bug · test bug · environment · data collision ·
  hard-limit blocker). Never fix by loosening assertions, `waitForTimeout`, global timeout
  increases or retries. Max 3 fix iterations, then stop and report.
- Do not touch unrelated files or pre-existing failing tests; commit only this workflow's files.
- Edit Markdown with an edit tool, not shell heredocs.

## Commands (PowerShell)
Capture raw output verbatim with `Tee-Object`; never retype results. `$E` is the evidence
folder; `$SPEC` is the spec path.
```powershell
$E='docs/course/evidence/2026-11-26-tc07-replace-book'
$SPEC='test/ui/regression/sites/demoqa/books/TC07-replace-book-in-collection.spec.ts'
$env:BASE_URL='https://demoqa.com'

npm run typecheck | Tee-Object "$E/raw/run-baseline.txt"                                  # Stage 0 (append the existing-specs run to the same file)
npx playwright test $SPEC --project=demoqa --workers=1 --retries=0 | Tee-Object "$E/raw/run-first.txt"   # first run, before any edit
npx playwright test $SPEC --project=demoqa --workers=1 --retries=0 | Tee-Object "$E/raw/run-final.txt"   # final single run
npx playwright test $SPEC --project=demoqa --repeat-each=5 --workers=4 --retries=0 | Tee-Object "$E/raw/run-stability.txt"
npx playwright test --project=demoqa --workers=1 --retries=0 | Tee-Object "$E/raw/run-regression.txt"     # the site's existing specs
$env:PLAYWRIGHT_HTML_OUTPUT_DIR="$E/playwright-report"
npx playwright test $SPEC --project=demoqa --workers=1 --retries=0 --reporter=html       # report
```
Stability may use what `spec-data-standard` M5 / `ui-locator-wait-standard` M6 prescribe instead.

## Definition of done
TC07 passes on `--project=demoqa` in the final run, 5/5 under the stability run, the site's
existing specs show no new failures versus baseline, teardown proof shows nothing left
behind, every gate was answered, and `run2-automate.md` has all 9 sections.

## Final deliverable
Use the evidence folder `docs/course/evidence/2026-11-26-tc07-replace-book/`.

- `raw/` — raw outputs, never retyped:
  - `raw/run-baseline.txt` — Stage 0 typecheck + existing specs
  - `raw/skill-<skill>-<mode>.txt` — each skill's report/violation output (one file per skill run)
  - `raw/run-first.txt`, `raw/run-final.txt`, `raw/run-stability.txt`, `raw/run-regression.txt`
  - `raw/teardown-proof.txt` — the identifiers created by the test (from test annotations)
    and, for each one, the read-only/API check proving it no longer exists
    (collection empty; worker account removed when the worker ends)
  Do not overwrite the run 1 files (`raw/test-run-*.txt`, `raw/spec-requirements-*.txt`).
- `playwright-report/` — HTML report of the final run; record its path (reports are not
  committed — I attach it)
- `run2-automate.md` with these sections, each pointing to its raw file:
  1. **Execution trace** — Stage | Skill + mode | Status (Executed / Executed — no change
     needed / Skipped / Blocked / Stopped) | Input consumed | Key output/decision |
     Violations found → fixed → `raw/skill-*.txt`
  2. **Changelog** — Created / Modified (what + why, signature changes and adapted callers) /
     Added-then-removed; BOOKS-14 → TC07 → spec mapping; list of files to commit
  3. **Locator inventory** — final Gate L table, with what I confirmed or replaced
  4. **Execution evidence** — commands, pass/fail counts, durations → `raw/run-*.txt`;
     HTML report path; teardown result → `raw/teardown-proof.txt`; note Chromium = project `demoqa`
  5. **Quality gate checklist** — each item with its evidence (command + result):
     tsc clean · no assertions in POs · aliases only · locator hierarchy, CSS/XPath
     justified · no `waitForTimeout` · created data deleted after every run ·
     parallel-safe · lint (or N/A)
  6. **Automation coverage** — steps automated vs manual, and why (include the step 9 ISBN oracle)
  7. **Skill feedback** — per skill: triggered correctly? output in the expected format?
     ambiguous rules? conflicts? manual intervention? proposed skill change
     (include the `chromium` vs `demoqa` project mapping)
  8. **Iteration log** — one row per gate decision or blocker:
     trigger → change in code/TC → change in the prompt/skill → why
  9. **Open questions** — numbered, including `[ASSUMPTION]` items, risks and follow-ups

Summarise the report in chat and list the files I must attach
(`run1-specify.md`, `run2-automate.md`, `raw/`, `playwright-report/`).
````
