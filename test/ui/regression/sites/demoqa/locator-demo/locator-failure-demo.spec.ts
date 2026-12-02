import { test, expect } from '@playwright/test';

/**
 * Concept-check "Locators": failure demo for two Gate L locators (anonymous, read-only, no data created).
 *  L11 /books  link of book B ........ getByRole('link', { name, exact })  -> ROLE level (2)
 *  L01 /login  username input ........ getByPlaceholder('UserName')        -> PLACEHOLDER level (4)
 * Each UI change is SIMULATED by mutating the DOM after load (what a redesign/new row would do).
 */
const BOOK_B = 'Learning JavaScript Design Patterns';

test.describe('L11 link by role+name vs CSS vs .nth()', () => {
  const catalogLink = (page: import('@playwright/test').Page) =>
    page
      .getByRole('row')
      .filter({ has: page.getByRole('link') })
      .getByRole('link', { name: BOOK_B, exact: true });

  test('baseline: all three strategies resolve to book B', async ({ page }) => {
    await page.goto('/books');
    await expect(catalogLink(page)).toHaveCount(1);
    await expect(page.locator('tbody tr:nth-child(2) a')).toHaveText(BOOK_B); // CSS by position
    await expect(page.getByRole('row').filter({ has: page.getByRole('link') }).nth(1)).toContainText(BOOK_B); // .nth() by row index
  });

  test('catalog reordered/new book inserted: role+name still right, CSS and nth() hit the wrong book', async ({ page }) => {
    await page.goto('/books');
    await expect(catalogLink(page)).toHaveCount(1);
    await page.evaluate(() => {
      const body = document.querySelector('tbody')!;
      body.prepend(body.lastElementChild!); // simulate new sort order / a new book on top
    });
    await expect(catalogLink(page)).toHaveText(BOOK_B); // PASS: matched by accessible name
    const cssText = await page.locator('tbody tr:nth-child(2) a').innerText();
    expect(cssText).not.toBe(BOOK_B); // CSS-by-position now silently points at ANOTHER book
    const nthText = await page.getByRole('row').filter({ has: page.getByRole('link') }).nth(1).innerText();
    expect(nthText).not.toContain(BOOK_B); // .nth(1) too: click() would open the wrong book, no error
  });

  test('id-based CSS breaks on a harmless markup change; role+name does not', async ({ page }) => {
    await page.goto('/books');
    await expect(catalogLink(page)).toHaveCount(1); // wait for the SPA to render the catalog first
    await page.evaluate(() => {
      const span = document.getElementById('see-book-Learning JavaScript Design Patterns')!;
      span.removeAttribute('id'); // dev renames/removes the id, link text and behavior unchanged
    });
    await expect(catalogLink(page)).toHaveCount(1); // still found
    await expect(page.locator('[id="see-book-Learning JavaScript Design Patterns"] a')).toHaveCount(0); // CSS: gone
  });
});

test.describe('L01 placeholder vs CSS vs .nth()', () => {
  test('baseline: all three resolve to the username input', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByPlaceholder('UserName')).toHaveCount(1);
    await expect(page.locator('#userName')).toHaveCount(1);
    await expect(page.locator('input').nth(0)).toHaveAttribute('placeholder', 'UserName');
  });

  test('field added before it (e.g. "Email"): placeholder still right, nth(0) fills the WRONG field', async ({ page }) => {
    await page.goto('/login');
    await page.evaluate(() => {
      const extra = document.createElement('input');
      extra.placeholder = 'Email';
      document.querySelector('form, #userName-wrapper')!.parentElement!.prepend(extra);
    });
    await page.getByPlaceholder('UserName').fill('alice'); // correct field
    await expect(page.getByPlaceholder('UserName')).toHaveValue('alice');
    await page.locator('input').nth(0).fill('bob'); // "worked": no error, but it typed into Email
    await expect(page.getByPlaceholder('Email')).toHaveValue('bob'); // wrong field written, test stays green
    await expect(page.getByPlaceholder('UserName')).toHaveValue('alice');
  });

  test('id renamed (CSS #userName breaks); placeholder is the user-visible contract', async ({ page }) => {
    await page.goto('/login');
    await page.evaluate(() => document.getElementById('userName')!.setAttribute('id', 'user-name-v2'));
    await expect(page.getByPlaceholder('UserName')).toHaveCount(1);
    await expect(page.locator('#userName')).toHaveCount(0); // CSS: 0 matches, fill() would time out
  });

  test('placeholder reworded: the placeholder locator fails LOUDLY (visible-text contract change)', async ({ page }) => {
    await page.goto('/login');
    await page.evaluate(() => document.getElementById('userName')!.setAttribute('placeholder', 'Email'));
    await expect(page.getByPlaceholder('UserName')).toHaveCount(0); // honest limitation: a user-facing locator follows user-facing text
  });
});
