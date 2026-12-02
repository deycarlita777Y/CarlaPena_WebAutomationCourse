## Skill Rule Enforcement: Overlooked Violations

Scope: TC07 (`test/ui/regression/sites/demoqa/books/TC07-replace-book-in-collection.spec.ts`), run 2 (2026-11-29).
All rule IDs and wording below are copied from `.claude/skills/*/SKILL.md`. Every skill in this repo numbers its rules (R1-R15, Q1-Q13), so no rule here is unnumbered.

### Skills applied to TC07 and the rules they define

| Skill | Rule IDs | Applied in (raw output) |
|---|---|---|
| spec-requirements-standard | Q1-Q13 | `raw/skill-spec-requirements-standard-M0.txt` |
| spec-data-standard | R1-R15 | `raw/skill-spec-data-standard-M0-M3.txt`, `raw/skill-spec-data-standard-M4-M5.txt` |
| api-setup-teardown-standard | R1-R10 | `raw/skill-api-setup-teardown-standard-Add.txt` |
| spec-quality-lifecycle-standard | R1-R12 | `raw/skill-spec-quality-lifecycle-standard-Create.txt` |
| ui-locator-wait-standard | R1-R20 | `raw/skill-ui-locator-wait-standard-M0-M6.txt` |
| spec-standards / test-standards / pom-architect | R1-R5 / R1-R9 / R1-R8 | `raw/skill-spec-standards-and-test-standards.txt` |

(Raw files live in `docs/course/evidence/2026-11-26-tc07-replace-book/`.)

Rules that go beyond a conventional manual review are the ones that compare the code against an upstream artifact (the TC handoff) and check where an expected value comes from, not whether the test passes. `spec-data-standard` R13 and R15 and `spec-requirements-standard` Q8 are of this kind.

### Table

| Skill | Rule ID | Exact rule quotation | Actual violation | Why it might have been missed | Detection evidence | Resolution |
|---|---|---|---|---|---|---|
| spec-data-standard | **R13** `EXPECTED_VALUE_FROM_CONTROLLED_SOURCE` (WARNING, MANUAL-FIX) | "an assertion on a data-bearing element (title, price, name, status, row) (1) checks presence only (`toBeVisible`, `toHaveCount(>0)`) when the TC intent is a value ... **Fix:** assert the exact value from the M4 source table." (`SKILL.md:320-322`) | TC07 step 9 asserted only the detail title. The TC oracle also requires URL query `search` = `{bookBIsbn}` (TC doc line 230). `otherBookTitle()` returned only a title, so the ISBN was not even reachable from the spec. | The test was green (it passed 15/15 earlier and every run in run 2). The title assertion is exact, so it looks strong. Nothing fails when the URL is wrong. Run 1 had already recorded the gap as an "Unresolved" follow-up (`run1-specify.md:138`) and asked whether to drop it (`run1-specify.md:166`). | `raw/skill-spec-data-standard-M0-M3.txt:31-32`: "Open item for M4 ... step 9 of the spec asserts only the detail title; the handoff oracle also requires URL query search". `raw/skill-spec-data-standard-M4-M5.txt:7`: "Before this run: step 9 asserted only the title (R13 open item). After: closed." `git show HEAD:...TC07...spec.ts` line 56 shows the old step 9 title. | **Resolved.** `otherBookTitle` became `otherBook<T>(...): T` (`books.data.ts`, diff in `git diff`). The spec now destructures `{ title: bookB, isbn: bookBIsbn }` (spec line 16) and step 9 asserts `toHaveURL(url => url.pathname === '/books' && url.searchParams.get('search') === bookBIsbn)` (spec line 72). Final run 1/1, stability 5/5 on 4 workers, regression 3/3, 0 retries (`run2-automate.md`). |
| spec-data-standard | **R15** `SINGLE_SESSION_PER_IDENTITY` (ERROR, MANUAL-FIX) | "within one test, more than one fixture or step generates an auth token/session for the same identity (UI login + API authenticate counts)." (`SKILL.md:329`) | TC07 logs in through the UI (step 2) while fixtures also authenticate through the API. The Stage 2 output downgraded this to a custom status `WARN-known` although the skill classes it ERROR. | Fixtures re-authenticate before every cleanup call, the test is stable, so the risk looks theoretical. | `raw/skill-spec-data-standard-M0-M3.txt:15`; audit row in `run2-automate.md:164`: "R15 labelled `WARN-known` although the skill classes R15 as ERROR, MANUAL-FIX; R3 `pass` cites an orphan check that M5 says did not run". | **Partially resolved.** Skill text hardened (`git diff .claude/skills/spec-data-standard/SKILL.md`: "use the rule's own severity (R15 is ERROR), never an ad-hoc status such as 'WARN-known'"). The residual risk itself remains by design (UI login is the test's subject). The edit was not re-run (`run2-automate.md:196`). |
| spec-requirements-standard | **Q8** `VERIFIABLE_ORACLE` (ERROR) | "Oracle needs a reference that does not exist ... or an Environment item names a config key that does not exist in `src/config/Env.ts`" (`SKILL.md:209`; this is the **current** wording, see caveat below) | Run 1 scored TC07 Q8 FAIL (90%, "Needs refinement"): the TC named `BASE_URL` for `siteUrl` while `.env.example` pointed `BASE_URL` at saucedemo. | The TC read as 100% complete. The mismatch is between a TC table cell and a different repo file. | `raw/spec-requirements-m0-before.txt` Q8 line (FAIL) and its note. | Resolved by user decision: fixtures, `playwright.config.ts` and `.env.example` moved to `BASE_URL` (`git diff`). **Caveat:** the Q8 text was edited after run 1 so that a key that exists but may point elsewhere is a Risks note, not a Q8 failure. Under today's wording this finding would not fail, so I do not use Q8 as the strongest example. |

### Detailed violation analysis

**Skill:** spec-data-standard

**Rule ID:** R13 `EXPECTED_VALUE_FROM_CONTROLLED_SOURCE` (WARNING, MANUAL-FIX), mode M4. The rule is unchanged by the post-run skill edits (the diff only adds the M4 output block and the HERMETIC/DETERMINISTIC note).

**Rule quotation** (`.claude/skills/spec-data-standard/SKILL.md:321-322`):
"an assertion on a data-bearing element (title, price, name, status, row) (1) checks presence only (`toBeVisible`, `toHaveCount(>0)`) when the TC intent is a value, or (2) compares against a literal whose source is not a created fixture, mock payload, dataset row or API discovery. ... **Fix:** assert the exact value from the M4 source table."
M4 step (`SKILL.md:221`): "identify the expected-value source of every assertion on data-bearing elements".

**Expected behavior:** every value the TC oracle states must be asserted, and each expected value must come from a controlled source (created fixture, dataset, API discovery). For TC07 step 9 the oracle is two values: URL query `search` = `{bookBIsbn}` and detail Title = `{bookB}` (`docs/test-cases/demoqa/book-store-crud-test-cases.md:230`), and `{bookBIsbn}` is declared as "API discovery: `BookController.getAll()` entry for `{bookB}`, field `isbn`" (line 212).

**Actual violation:** at HEAD, step 9 was `'9. Click the title bookB; the detail Title = bookB'` (HEAD spec line 56) and asserted only `bookInfoBlock` visible and `titleValue` text. The URL half of the oracle was not asserted. The helper `otherBookTitle(catalog, excludedTitle): string` (HEAD `books.data.ts:33`) discarded the ISBN, so the spec had no controlled source for it. A wrong or missing `?search=` query would still pass. The TC document and the spec disagreed, and the spec was the weaker side.

**Why it could have been missed:** the test passed in every run, including the 15/15 repeat and the three-test regression. The title assertion is exact and its value comes from API discovery, so a reviewer checking "exact assertion, controlled source" sees a clean step. The ISBN gap only appears if the reviewer diffs the spec step against the TC oracle column. It had in fact been noted twice as a follow-up in run 1 (`run1-specify.md:44`, `:138`, `:166`) and could have stayed an open question, since "a passing run does not cover it". Stability and parallel runs cannot expose it either: the gap is a missing oracle, not flakiness.

**How the skill caught it:** the Stage 2 data scan walked each assertion on a data-bearing element and asked for its source (R13 / M4 step), then compared step 9 with the handoff oracle. The result was recorded as `Open item for M4: R13 ... step 9 of the spec asserts only the detail title; the handoff oracle also requires URL query search = {bookBIsbn} -> MANUAL-FIX: extend otherBookTitle() (single caller) to expose the ISBN` (`raw/skill-spec-data-standard-M0-M3.txt:31-33`). The same rule's M4 output then lists the ISBN source as `BookController.getAll() via otherBook()`.

Honesty note: the literal R13 condition (1) is "presence only when the TC intent is a value", and step 9 did assert an exact title, so R13 matches this case by its purpose (every value in the oracle needs an asserted, controlled-source value) more than by its literal wording. The finding was also partly pre-known from run 1's TC audit; what R13 added was a mandatory, rule-numbered check that turned the open question into a required fix (Gate B, approved by the user, `run2-automate.md:196`).

**Resolution:** resolved in code and in the TC document.
- `src/data/sites/demoqa/books.data.ts`: `otherBook<T extends { title: string }>(catalog, excludedTitle): T` returns the whole entry (single caller, no parallel helper).
- Spec line 16: `const { title: bookB, isbn: bookBIsbn } = otherBook(await bookController.getAll(), bookA);`
- Spec lines 70-72: step 9 renamed to include the URL query and asserts `toHaveURL((url) => url.pathname === '/books' && url.searchParams.get('search') === bookBIsbn)`.
- TC Risks note updated: "Step 9 spec follow-up closed 2026-11-29" (TC doc line 240).
- Verification (`run2-automate.md`, `raw/run-first.txt`, `run-final.txt`, `run-stability.txt`, `run-regression.txt`): first run passed, final 1/1, stability 5/5 with 4 workers and retries 0, regression 3/3. `observe.js` confirmed anonymously that the catalog link and URL carry the ISBN (`raw/locator-observation.txt`).

**Evidence:**
- Skill file: `.claude/skills/spec-data-standard/SKILL.md:221`, `:320-322`
- Skill output: `raw/skill-spec-data-standard-M0-M3.txt:31-33`, `raw/skill-spec-data-standard-M4-M5.txt:2-7`
- Implementation before/after: `git show HEAD:test/ui/regression/sites/demoqa/books/TC07-replace-book-in-collection.spec.ts` (line 56), current spec lines 16, 70-72; `git diff -- src/data/sites/demoqa/books.data.ts`
- Requirement: `docs/test-cases/demoqa/book-store-crud-test-cases.md:212, 230, 240`
- Narrative: `docs/course/evidence/2026-11-26-tc07-replace-book/run2-automate.md` trace rows 8, 10, 14 and the gate table row for Gate B

### Limits of this audit
- Outputs under `raw/` were produced by the agent applying the rules manually ("the skill has no executable", `skill-spec-requirements-standard-M0.txt`); there is no tool log that proves a rule fired independently of the agent.
- Skill files were edited after run 2 (`git status`: 6 SKILL.md files modified). Wording cited from `SKILL.md` is the current working copy; R13 and R15 text are unchanged by those edits, Q8 is not.
- Those skill edits were not re-run (`run2-automate.md:195-196`).
