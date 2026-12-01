**Part A — Core concepts (required)**
## 1. Test Lifecycle: Map your test to the five phases (Specify, Arrange, Act, Assert, Run)

**Specify:** decide what we want to review.
**Arrange:** get everything ready first.
**Act:** do what a real user would do.
**Assert:** check the result is correct.
**Run:** start the test and read the report: pass/fail.

## 2. Setup and teardown: Which fixture creates your test data and which one removes it? What would happen to the next run, and to a parallel worker, if the teardown did not exist?

**Creates:** `workerUser` makes a test account, and `createdBook` puts one book in that account's list.
**Removes:** the code after `await use()` in those same fixtures deletes the book, and `workerUser` deletes the account at the end.
**Next run:** without teardown, old books and accounts could remain, so a test that expects "exactly 1 book" could find extra ones and fail.
**Parallel worker:** each worker has its own account, so they don't touch each other.

## 3. Locators: Pick two locators from your Gate L table. Explain why each one is at its hierarchy level, and what would break if you replaced it with a CSS selector or a position (`.nth()`).

**Book link (`getByRole('link', { name: title })`):** it finds the link by what it is (a link) and its name.
**Username box (`getByPlaceholder('UserName')`):** it finds the box by the grey hint text a user sees inside it.
**CSS selector:** it depends on hidden code (like ids, so if a developer renames `#userName`).
**Position (`.nth()`):** if a new book or field is added first, `.nth(0)` picks the first element from a locator that matches several elements.

## 4. Assertions: Show one assertion that checks an exact value and one that only checks presence. Why is the exact one stronger? Where does its expected value come from?

**Exact:** checks the message says exactly word (toBe('Book deleted.')).
**Presence only:** only checks that something is on the page (toBeVisible()).
**Why exact is stronger:** presence passes even if the content is wrong.
**Where the value comes from:** the requirement and data file (`bookAlerts`).

## 5. Waits: Identify one state-changing action in your test and the terminal state it waits for. Why is that better than `waitForTimeout`?

**Action and end state:** after clicking delete on a book, the test waits until the book list shows 0 books.
**Why better:** it moves on the moment the list is empty, so it never goes too early or wastes time.
**`waitForTimeout`:** a fixed guess; too short -> the test fails, too long -> it is slow.

## 6. Flakiness: Your stability run used `--repeat-each` with parallel workers. What kind of bug would that run expose that a single run would not?

**Repeating:** running the same test many times will show bugs that only happen sometimes.
**Parallel workers:** tests running at the same time.
**Together:** they reveal "it passes once but fails sometimes" 
**Bugs:** timing, shared data, leftover cleanup.

**Part B — AI as an assistant (required)(choose 3 from Part B)**

## 9. Which skill rule caught something you would have missed? Quote the rule ID and the violation.

**Rule:** `spec-data-standard` **R13** (`EXPECTED_VALUE_FROM_CONTROLLED_SOURCE`): "assert the exact value" the test case expects.
**Violation:** step 9 only checked the book title, but the test case also said the web address must contain the book's ISBN (its ID number).
**Why I'd miss it:** the rule made me compare the test with the requirement.
**Fix:** I added a check that the address contains the ISBN (`search = bookBIsbn`).

## 11. If you had to explain your test to a new teammate without the AI reports, what are the three things they must understand first?

**1. Goal:** the TC07 checks that a user can replace a book: delete book A, add book B, and only B is left.
**2. Own data:** the test makes its own account and book, then deletes them, like cleaning your desk after an exam.
**3. Reading a failure:** if it fails at a specific step, you know exactly which step went wrong.

## 12. Name one limit of AI-assisted automation you observed in this exercise and how the workflow detected it.
**Wrong expected result:** Step 9 of the TC said the URL contains ?book=, but the site really uses ?search=<isbn>. 
**How it was detected:** The feasibility checks on the live site caught it, and the TC was fixed.