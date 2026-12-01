# TC07 Run 1 — Specify (Improve mode) — evidence report

Run date: 2026-11-28 (folder name keeps `2026-11-26` as the prompt specified) · Site: demoqa · URL source in the TC: `Env.baseUrl` (`BASE_URL`), per the user's decision below; the code still uses `Env.demoqaUrl` (`DEMOQA_URL`) · Browser: chromium · Target: TC07 only · Requirement: BOOKS-14
Raw evidence: `raw/spec-requirements-m0-before.txt`, `raw/spec-requirements-m0-after.txt`, `raw/feasibility.txt`.
Report format: sections 1, 3 and 5 as requested by the user (replaces the earlier 8-section layout). The content of the old sections 2, 4, 6, 7 and 8 is kept inside these three sections.
Scope: only the TC07 section and this folder were written. No spec, fixture, data or config file was touched.
Update (same day, at the user's request): the first version of this report had no test execution because run 1 forbids it. The user then asked for the pasted stability content to be reported "after running the TC07", so TC07 was executed (steps 10–12 below, raw files `raw/test-run-baseline.txt`, `raw/test-run-stability.txt`). This overrides run 1's "no test run" rule for those steps only; the "no code edits" rule still held.
**Decision update (user, after the runs above):** the user asked that the TC use `BASE_URL` as the `siteUrl` source (open question 1). TC07 data table and M4 handoff were changed to `Env.baseUrl` (`BASE_URL`), with a change-log entry; Risks follow-up (2) is back. Nothing in code changed. Consequences, stated plainly: (a) the Q8 finding and fix described below were made under the earlier instruction (`DEMOQA_URL`) and are now **reversed**; the raw before/after M0 files describe the TC at assessment time and were not rewritten; (b) under the same Q8 reading used in this report, the TC would again score 90% (Needs refinement), whereas the skill's own text (`Env.baseUrl`) accepts it, so the grade depends on that reading and was **not re-run**; (c) the TC and the code now name different variables for demoqa (spec follow-up); (d) the test runs above used `DEMOQA_URL` through the fixtures, so they remain valid for the code but say nothing about running with `BASE_URL`, which in `.env.example` points to saucedemo.
**Code alignment (user, final step):** the user then asked to align the code to `BASE_URL`. Files changed: `src/fixtures/sites/demoqa.fixtures.ts` (4 × `Env.demoqaUrl` → `Env.baseUrl`), `playwright.config.ts` (the `demoqa` project no longer overrides `baseURL`; it inherits `Env.baseUrl`), `.env.example` (comments: one `BASE_URL` per run, `DEMOQA_URL` unused by demoqa). `Env.ts` was not touched (`Env.demoqaUrl` still exists, now unused by demoqa). This **supersedes** the statements below that the code uses `DEMOQA_URL`, and "Configuration changes: none" / "Code changed: none" in the Handoff: those describe the state before this step. Verification: `npx tsc --noEmit` clean; `npx playwright test TC07 --project=demoqa --repeat-each=3 --workers=3 --retries=0` → 3 passed (`raw/test-run-baseurl.txt`), with `.env` `BASE_URL=https://demoqa.com` and `DEMOQA_URL` unset. Not verified: any other demoqa TC, and the saucedemo/automationexercise projects. Known consequence: `BASE_URL` is a single value per run, so demoqa and saucedemo can no longer run in one invocation with different URLs; the `.env.example` default (saucedemo) makes `--project=demoqa` fail unless `BASE_URL` is overridden. Scripts or CI that relied on `DEMOQA_URL` need updating (none found in the repo outside the files above).
The previous version of this folder (run of 2026-11-26) was backed up to the session scratchpad before being overwritten.

## 1. Execution Trace

| # | Action | Reason | Command | Result | Evidence |
|---|---|---|---|---|---|
| 1 | Read `CLAUDE.md` | Prompt: "Read CLAUDE.md first" | Glob / `find . -iname CLAUDE.md` | **File does not exist** anywhere in the repo. Skill files, `src/config/Env.ts` and the code were used as context | Open question 5 |
| 2 | Inspected existing state | Prompt: treat the existing change log and handoff as baseline, not proof | `ls` of the evidence folder, `git status`, `git diff -U0` | The folder already held a full set of files from the 2026-11-26 run; the TC file has **uncommitted** edits from that run (TC07 only: steps, data, handoff, change log). The "before" baseline is therefore the working copy, not git HEAD | `git status`: `M book-store-crud-test-cases.md`, `?? docs/course/evidence/` |
| 3 | Backed up the old evidence | The folder is untracked, so overwriting is irreversible | `cp -r` to the scratchpad | Copy made | scratchpad `prev-evidence/` |
| 4 | Read env wiring and read-only references | Detect TC vs spec vs code drift | Read `Env.ts`, `.env`/`.env.example` (URL keys only), spec, `books.data.ts`, `demoqa.fixtures.ts`, `playwright.config.ts` | Code uses `DEMOQA_URL` (`Env.demoqaUrl`) for demoqa; `.env.example` `BASE_URL` = saucedemo; the working-copy TC names `BASE_URL` as `siteUrl` source | grep output, see raw before file |
| 5 | **1a** M0 Assess on the unmodified TC07 | Baseline before any edit | Skill `spec-requirements-standard` M0, written with a file-write tool | **90% Needs refinement**, failed Q8 | `raw/spec-requirements-m0-before.txt` |
| 6 | **1b** M2 Refine (Q8 only) | Fix every failed Q-rule, nothing else | Edit tool on the TC07 section | `siteUrl` source → `Env.demoqaUrl` (`DEMOQA_URL`) in the data table and the M4 handoff; moot Risks follow-up removed; one change-log entry appended | TC07 section, Change log last entry |
| 7 | **1d** Feasibility, read-only | Prompt critical steps | `curl https://demoqa.com/BookStore/v1/Books`; Playwright anonymous probe of `/login`, `/books`, one detail page (first attempt failed on a wrong selector, rerun succeeded) | Catalog 200, 8 books; login inputs and buttons seen; links `/books?search=<isbn>`; delete dialog and both alerts are behind login → not observable | `raw/feasibility.txt` |
| 8 | **1c** M0 Assess again + M4 | Ready check | Skill M0 / M4 | **100% Ready**, no TBD; M4 block replaced (content changed) | `raw/spec-requirements-m0-after.txt` |
| 9 | Gate A | Prompt rule | n/a | Not triggered: TC07 Ready and Automatable. Two [ASSUMPTION]s remain and are open questions | below |
| 10 | Project inspection for isolation issues (pasted Step 1) | Find isolation and timing risks before running | Read `playwright.config.ts`; `grep -rn "waitForTimeout\|setTimeout\|sleep" test/ui/regression/sites/demoqa src/pages src/fixtures` | Config: `demoqa` project, `fullyParallel: true`, `retries` 0 locally (2 on CI), `workers` undefined locally (1 on CI), project timeout 90 s. Spec data isolation: `workerUser` (one API-created account per worker), `createdBook` after verified-empty `cleanBookshelf`. **No arbitrary waits found** (grep returned nothing). No confirmed isolation problem | grep output empty; config read |
| 11 | Baseline execution (pasted Step 2) | Record actual pass/fail/flaky | `npx playwright test TC07 --project=demoqa --workers=1 --retries=0 --reporter=list` | **1 passed, 0 failed, 0 skipped, 0 flaky** (27.1 s test, 36.9 s total) | `raw/test-run-baseline.txt` |
| 12 | Stability execution | Expose intermittent and parallel-only failures | `npx playwright test TC07 --project=demoqa --repeat-each=6 --workers=3 --retries=0 --reporter=list` | **6 passed, 0 failed, 0 skipped, 0 flaky** (28.9–36.3 s per test, 1.5 m total). Retries were 0, so no failure could be hidden | `raw/test-run-stability.txt` |
| 13 | Implementation and remediation (pasted Step 3) | Fix only confirmed problems | none | **Nothing changed in code.** No failing test, no arbitrary wait and no shared data was found, so there was no confirmed problem to fix. Retry counts were not raised. The only modification is the TC07 document edit of step 6 | `git status`: only the TC file is modified |

Evidence limits: both runs hit the live public demoqa.com and create real accounts through the API (the project's `workerUser` fixture, deleted when the worker ends). I did not inspect the demoqa side to confirm cleanup after the runs.

### Requirement gaps (kept from old section 2)

Derived ACs (no user story exists; all [DERIVED] from the TC objective and observation):
- [DERIVED] AC-1: after the replacement the collection holds exactly one book, `{bookB}`, and `{bookA}` is gone.
- [DERIVED] AC-2: deleting requires confirmation, then shows the alert `Book deleted.`.
- [DERIVED] AC-3: adding from the detail page shows the alert `Book added to your collection.`.
- [DERIVED] AC-4: opening a catalog title navigates to `/books?search=<isbn>` (observed 2026-11-28).

Contradictions and drift (each classed as "TC fix" or "spec follow-up"):

| # | TC vs product vs spec | Class | Resolution |
|---|---|---|---|
| a | Step 9 oracle originally said URL contains `?book=`; product uses `?search=<isbn>` (observed 2026-11-28); the spec asserts only the title | TC fix (already done 2026-11-26, re-verified today) + **spec follow-up** | TC oracle is `search` = `{bookBIsbn}`. Spec never asserts the URL and `otherBookTitle()` returns only a title, so an ISBN helper is needed. Not fixed (no code edits) |
| b | Stale "Spec follow-up (not done here)" note in Risks | TC fix (done 2026-11-26) | Replaced then; today the remaining item (2) of that note was itself stale and was removed |
| c | The 2026-11-26 edit set `siteUrl` to `BASE_URL`; this run's prompt, the spec, the fixtures and the demoqa project use `DEMOQA_URL` | **TC fix** (this run, Q8) | `siteUrl` = `Env.demoqaUrl` (`DEMOQA_URL`) |
| d | Skill Project Context says the base URL is `Env.baseUrl` (`BASE_URL`); `test-standards` says `Env.<site>Url`; code uses `demoqaUrl` | Conflict, reported, not resolved in the skills | Prompt + code followed. See Handoff, skill feedback |

Assumptions (all also in the TC07 Risks note):
- [ASSUMPTION] The delete dialog (role `dialog`, name "Delete Book", OK) and both browser alerts are unchanged since the DOM inspection and 15/15 repeat run of 2026-11-25. They sit behind login; not observable today.
- [ASSUMPTION] Bot protection does not block "Add To Your Collection". Today no iframe or reCAPTCHA element was present on the anonymous pages; on 2026-11-26 an invisible reCAPTCHA frame and ad iframes were seen. Ads are non-deterministic. Nothing was bypassed.

### Feasibility and automation decision (kept from old section 4; source `raw/feasibility.txt`, observed 2026-11-28)

| Critical step | Evidence | Result |
|---|---|---|
| Login form | Anonymous `/login`: `userName`, `password`, buttons Login / New User | Automatable |
| Delete-confirmation dialog | Behind login; DOM inspection 2026-11-25 | Automatable, [ASSUMPTION] |
| Alert after delete / add | Behind login; 15/15 passes 2026-11-25 | Automatable, [ASSUMPTION] |
| Catalog discovery of Book B | `GET /BookStore/v1/Books` → 200, 8 books; A = [0], B = [1] from one call | Automatable |
| Detail link / URL | `/books?search=9781449331818` after clicking the 2nd title | Automatable |
| Bot protection, ads, iframes | None present today; present on 2026-11-26; no visible challenge either day | Automatable, no workaround |

**Decision: Automatable** (same as the TC07 Automation field).

## 3. Assessment Before → After

### Before

- Test stability (measured, step 11): the TC07 spec passed in a single run: 1 passed, 0 failed, 0 flaky (`raw/test-run-baseline.txt`). Flaky tests: none observed. Whole-suite counts were not measured; only TC07 was run.
- Existing isolation mechanisms (from reading the TC, spec and fixtures, not from execution): per-worker account fixture `workerUser`; `createdBook` depends on `cleanBookshelf` (collection verified empty before seeding, emptied after); `{bookB}` derived from API discovery, not hardcoded.
- Shared resources and potential conflicts: the catalog is shared public read-only data; the collection belongs to the worker's own account. The `siteUrl` reference in the TC pointed at `BASE_URL`, which in this repo can be another site (`.env.example`: saucedemo).
- Known timing issues: async steps 2, 6, 10 (login redirect, native alerts) already carry terminal and failure states in the TC. Ads/iframes can delay `domcontentloaded` (probe needed long timeouts).
- Initial evidence: `raw/spec-requirements-m0-before.txt` — **90% Needs refinement**, failed Q-rule: Q8.

| Failed Q-rule (before) | Reason (one line) |
|---|---|
| Q8 VERIFIABLE_ORACLE (ERROR) | `siteUrl` source `BASE_URL` does not reliably resolve to demoqa; the code and prompt use `DEMOQA_URL`. (Judgement call: the skill has no rule for a wrong env source; Q8 "reference that does not exist" is the closest. Without it the TC would score 100% while contradicting the prompt.) |

### Changes implemented

| File | Problem | Change | Justification | Expected improvement |
|---|---|---|---|---|
| `docs/test-cases/demoqa/book-store-crud-test-cases.md` (TC07 data table) | `siteUrl` → `BASE_URL` | → `Env.demoqaUrl` (`DEMOQA_URL`) | Matches prompt, fixtures, demoqa project | Run 2 provisions the right site |
| same (M4 handoff) | Same source comment | Same correction | Handoff must equal the table | Consistent handoff |
| same (Risks) | Follow-up "(2) spec resolves from DEMOQA_URL, not BASE_URL" existed only because of the wrong edit; dates stale | Removed (2); dates → 2026-11-28 | Avoid a false follow-up | Accurate notes |
| same (Change log) | — | Appended `M2 (2026-11-28) Q8 …`; existing entries untouched | Skill M2 step 4 | Traceable |

### After

- TC07 stability (measured, step 12): 6 of 6 repetitions passed with 3 parallel workers and retries 0 (`raw/test-run-stability.txt`). Remaining flaky tests: none observed. Document state: `raw/spec-requirements-m0-after.txt` — **100% Ready**, no `TBD`, two labelled [ASSUMPTION]s.
- Isolation improvements: none made. The code was not changed, so "Before" and "After" test results describe the **same code** under different run settings. The improvement in this report is to the document (Q8), not to the test.
- Behind-login [ASSUMPTION]s are now partly supported: the full flow (login, delete dialog, `Book deleted.` alert, add, `Book added to your collection.` alert) ran green 7 times today. This is execution evidence only; it does not prove the exact dialog title.

| Metric | Before | After |
|---|---|---|
| Total tests | 1 (`raw/test-run-baseline.txt`) | 6 (`raw/test-run-stability.txt`) |
| Passed | 1 | 6 |
| Failed | 0 | 0 |
| Flaky tests | 0 | 0 |
| Repetitions | 1 | 6 (`--repeat-each=6`) |
| Parallel workers | 1 | 3 |
| Stability | No failure in one run; one run says little about intermittency | No failure in 6 repetitions across 3 workers, retries 0. Small sample, so not proof of full stability |
| M0 score (document, measured) | 90% Needs refinement | 100% Ready |
| Not measured | Whole-suite counts, other TCs, other environments, CI (1 worker) | same |

### Technical assessment

*What kind of bug would a stability run with `--repeat-each` and parallel workers expose that a single run would not?* One that depends on timing or on shared state: a single run passes by luck of ordering. The explanation below is reasoning from the code and the TC history. The measured part is only this: the actual run found no such bug (6/6 passed, 3 workers).

- **Repeated executions** expose intermittent failures (ad overlay intercepting a click, alert missed because the handler attached late, login redirect racing the assertion). One pass proves little; N passes give a failure rate.
- **Parallel workers** expose race conditions between tests that touch the same account or collection.
- **Shared test data** can collide: a username or collection reused by two workers makes one delete or reset the other's books.
- **Shared application state**: demoqa's server holds one collection per account, so two tests on one account interfere.
- **Passes alone, fails together:** the data is correct only when nobody else touches it.
- **Concrete project example (from the TC change log):** TC07 once used a shared account (`bookStoreUsers.appUser`) and a note said it "must not run concurrently". If TC07 and TC08 ran in parallel on that account, `cleanBookshelf` or the delete step of one test would remove the book the other expected (`totalRows` 1 vs 0). The current design (`workerUser`, one account per worker, with `createdBook` seeded after a verified clean) removes that collision. Today's run supports this: with 3 workers each repetition used its own account and none collided (6/6 passed). That is evidence for 6 repetitions only, not a proof, and the old shared-account failure was **not reproduced** here (the shared account no longer exists), so it remains a hypothesis about the past design.

## 5. Handoff

### Deliverables

- Files modified: TC07 section of `docs/test-cases/demoqa/book-store-crud-test-cases.md` (data table, M4 handoff, Risks, change log). Nothing else in the TC file.
- Files created or overwritten: this folder (`run1-specify.md`, 5 raw files). The 2026-11-26 versions were overwritten (backup in the scratchpad).
- Playwright configuration changes: none. Test improvements: none; no confirmed problem existed to fix.
- Stability commands run:
  - `npx playwright test TC07 --project=demoqa --workers=1 --retries=0 --reporter=list`
  - `npx playwright test TC07 --project=demoqa --repeat-each=6 --workers=3 --retries=0 --reporter=list`
- Reports/logs: `raw/test-run-baseline.txt`, `raw/test-run-stability.txt`. Playwright also wrote its default HTML report and `test-results/` locally; they do not appear in `git status`.
- M4 block: replaced; it is in the TC07 section. Differences vs the baseline: only the `siteUrl` source comment. Fixture names `workerUser`, `cleanBookshelf`, `createdBook` are named consistently in preconditions, postconditions and the handoff; run 2 validates them (Gate B).

### Final status

**Stable** by the pasted definition ("all relevant tests passed the final stability validation"): TC07 passed 1/1 and 6/6 with 3 workers and no retries. Qualification: this is a small sample against a live public site, TC07 only, one machine, `local` environment, not CI (1 worker). Document status is **Ready (100%)** and feasibility is **Automatable**. Gate A did not trigger.

### Remaining issues

- Unresolved failures: none observed.
- Unresolved: spec follow-up — step 9 URL (`?search=<isbn>`) is not asserted by the spec (a passing run does not cover it).
- Suspected, unverified: the exact dialog title ("Delete Book") is only assumed; bot protection may reappear (seen 2026-11-26, absent 2026-11-28). Run time is 29–36 s per test against the 90 s project timeout, so there is headroom but the timing depends on remote API latency.
- Technical limitation: behaviour behind login cannot be observed read-only.
- External conditions: demoqa ads and iframes are non-deterministic and slow page loads.

### Skill feedback (`spec-requirements-standard`)

**Format audit (2026-11-29).** One skill ran in this phase. Expected formats come from `.claude/skills/spec-requirements-standard/SKILL.md` (M0 `ASSESSMENT` block, M2 `REFINED` block + Change log, M4 YAML handoff, "Violation output format"). Findings and format are judged separately. Status scale: PASS / PARTIAL / FAIL / NOT VERIFIABLE.

| Skill | What the skill found | Expected format | Actual output format | Format compliance | Evidence |
|---|---|---|---|---|---|
| `spec-requirements-standard` M0 — before (stage 1a) | TC07 28/31 = 90% "Needs refinement"; only failed rule Q8 (`siteUrl` source `BASE_URL` vs `DEMOQA_URL`). Finding validity is questionable: Q8's condition is "reference that does not exist (dataset, mock, API discovery)", and the skill's own Project Context names `Env.baseUrl`; the report itself calls it a "judgement call". The user later reversed the fix (change log line 261). Weights check out: 9 ERROR × 3 + 4 WARNING × 1 = 31 | `[spec-requirements-standard] ASSESSMENT` · `File:` · `TC07 <score>% <grade> top gaps:` · `Average … Ready n/total` · `Most frequent gaps:` · `Recommended next mode:`; a failure should use the Violation block (`SEVERITY — RULE`, `File`, `TC`, `Issue`, `Fix: … MANUAL-FIX`) | All six template lines present and in order. Added (not in template): `Run date`, `Target`, `Weights`, per-rule Q1–Q13 table, "Notes (not scored)". The Q8 failure is a free-text paragraph inside the rule table, not a Violation block (no `Issue:`/`Fix:` lines) | **PARTIAL** — template complete, but the failure is not in the Violation format. Skill gap: score 90.3% with a failed ERROR rule has no grade band (Needs refinement is defined as 60–89); the output used "Needs refinement" | `raw/spec-requirements-m0-before.txt` — header, "Rule results" (Q8 row), TC07 line, "Notes (not scored)" |
| `spec-requirements-standard` M0 — after (stage 1c) | TC07 31/31 = 100% "Ready", no TBD, 2 labelled `[ASSUMPTION]`. Q8 pass cites `Env.demoqaUrl`/`DEMOQA_URL`; the TC now says `Env.baseUrl`, so this raw file is stale against the final TC (run1 header, "Decision update", already says it was not rewritten) | Same `ASSESSMENT` block | All template lines present (`TC07 100% Ready`, `Average: 100% Ready: 1/1`, `Most frequent gaps: none`, `Recommended next mode`). Same extras as "before"; adds a "Handoff (M4)" paragraph. No failure to format | **PASS** (format). Content is superseded history, not a format defect | `raw/spec-requirements-m0-after.txt` — header, TC07 line, "Handoff (M4)" paragraph |
| `spec-requirements-standard` M2 Refine (stage 1b) | Fixed Q8 only (`siteUrl` → `Env.demoqaUrl`, later reversed by the user). Not visible in any raw file | `[spec-requirements-standard] REFINED — TC07` with `Score: before → after`, `Changes:`, `Open questions:`; Change log entry `Qn — <what and why>` | No raw capture of the REFINED block (the prompt required raw files only for M0 before/after and feasibility). The Change log entry exists in the TC but is prefixed `M2 (2026-11-28) Q8 — …`; before → after appears only in this report's section 3 | **NOT VERIFIABLE** for the REFINED block; the Change log entry is present (variant prefix) | TC file `docs/test-cases/demoqa/book-store-crud-test-cases.md` TC07 Change log lines 260–261; no `raw/` file |
| `spec-requirements-standard` M4 Handoff (stage 1c) | Replaced the handoff because `siteUrl` changed; fixtures `workerUser`, `cleanBookshelf`, `createdBook` named consistently | YAML block: `tc`, `title`, `suite`, `tags`, `automation`, `fixtures` (state, seed), `data` (name/class/source), `captured`, `steps` (action/oracle), `postconditions`; no code generated | Block present under TC07 with every required key; extras `requirement`, `identity`; 11 steps with oracles; async steps carry terminal + failure states. Verified in the TC file, not in `raw/`; `siteUrl` comment is `Env.baseUrl` while `raw/spec-requirements-m0-after.txt` says `DEMOQA_URL` | **PASS** (format). Traceability gap: no raw capture of the block | TC file lines 265–330 ("Automation handoff (M4)"); `raw/spec-requirements-m0-after.txt` "Handoff (M4)" |

Not skill outputs (inspected, not scored): `raw/feasibility.txt` (stage 1d, no skill; matches the prompt's "source + date per critical step" and ends with a DECISION line) and `raw/test-run-baseline.txt`, `raw/test-run-stability.txt`, `raw/test-run-baseurl.txt` (Playwright runs; counts 1/1, 6/6, 3/3 match sections 1 and 3 above). The gap noted by this audit: no skill was run for stage 1d, so nothing in `raw/` tests the feasibility step against a skill format.

- Triggered correctly: yes, M0 → M2 → M0 → M4. Format: see the audit above (corrects the earlier statement "Output format matched"). "Average" and "Most frequent gaps" are redundant for one TC.
- Ambiguous rules: (1) no rule covers a wrong Environment source, so the finding had to be filed under Q8; (2) Q6 requires failure states while behind-login text is unobservable (structural states were used); (3) "TBD blocks Ready" is silent on `[ASSUMPTION]`; (4) Q8 does not say to verify URL or parameter oracles against the live site (the `?book=` defect was found only by observation).
- Conflicts (reported, not resolved silently): skill Project Context (`Env.baseUrl`/`BASE_URL`) vs prompt and `test-standards` (`Env.<site>Url`); skill cites `@data/auth.data` but the repo path is `@data/sites/demoqa/auth.data`; the prompt says read `CLAUDE.md`, which does not exist; the pasted stability prompt (baseline run, code fixes) conflicts with run 1's no-code, no-run rules. The user first chose the report layout only, then asked for the results after running TC07; so tests were run and code stayed unchanged. The prompt should state which rule wins.
- Process lesson: the 2026-11-26 run followed an earlier prompt version and moved the TC to `BASE_URL`; this run reversed it. A prompt change after a run leaves uncommitted TC edits that contradict the new prompt.
- Manual intervention: one probe selector fix. Proposed skill changes: add a Q-rule or note for "Environment item source must name the exact env key"; Q6 "state failure structurally when text is unobservable"; allow labelled `[ASSUMPTION]` in a Ready TC; name the env variable in Project Context.
- Added by the format audit: (1) define a grade for score ≥ 90 with a failed ERROR rule; (2) state whether M0 emits Violation blocks or only the summary template; (3) require the M2 `REFINED` block to be saved to `raw/` (the prompt should list it); (4) Q8 gives no way to judge a wrong environment source, so the same TC state scored Q8 FAIL here and Q8 pass in run 2 (`raw/skill-spec-requirements-standard-M0.txt`): the rule is applied inconsistently.