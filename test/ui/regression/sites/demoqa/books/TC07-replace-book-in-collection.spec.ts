import { test, expect } from '@fixtures';
import { bookAlerts, otherBook, singleBookCollection } from '@data/sites/demoqa/books.data';

test.describe('Books', () => {
  test(
    'TC07: Replace a book in the user\'s collection',
    { tag: ['@mutates-data'] },
    async ({ page, bookStorePage, bookStoreLoginPage, bookDetailPage, profilePage, createdBook, bookController, workerUser }) => {
      // SPECIFY: objective = a user replaces a book in their collection (delete Book A, add a different Book B), BOOKS-14.
      //   Scenario/data: this test() block; data in @data/sites/demoqa/books.data (bookAlerts, otherBook, singleBookCollection).
      // ARRANGE (API, via fixtures): workerUser (worker-scoped account), cleanBookshelf (empty before/after),
      //   createdBook (seeds Book A) - all in src/fixtures/sites/demoqa.fixtures.ts. Book B is discovered below.
      // createdBook seeds exactly one book (Book A) via API (precondition) and empties the collection afterwards.
      // Book B (title and isbn) is the first catalog entry that is not Book A, discovered through the API (not read from the UI).
      const bookA = createdBook.title;
      const { title: bookB, isbn: bookBIsbn } = otherBook(await bookController.getAll(), bookA);
      // Identifiers of the data this test works on (no password): evidence for the teardown proof.
      test.info().annotations.push(
        { type: 'worker-user', description: `${workerUser.username} (id ${workerUser.id})` },
        { type: 'book-a', description: createdBook.isbn },
        { type: 'book-b', description: bookBIsbn },
      );

      // ARRANGE (UI, steps 1-4): navigate, log in as workerUser, confirm the seeded precondition (1 row = Book A).
      await test.step('1. Open /login; the username input is visible', async () => {
        await bookStorePage.navigate('/login');
        await expect(bookStoreLoginPage.usernameInput).toBeVisible();
      });

      await test.step('2. Log in with the worker account; the URL path is /profile', async () => {
        await bookStoreLoginPage.login(workerUser.username, workerUser.password);
        await expect(page).toHaveURL(/\/profile$/);
      });

      await test.step('3. Open /profile; the username value is the worker account', async () => {
        await profilePage.navigate('/profile');
        await expect(profilePage.usernameValue).toHaveText(workerUser.username);
      });

      await test.step('4. Read the books table; exactly 1 row with title = bookA', async () => {
        await expect(profilePage.bookRows).toHaveCount(singleBookCollection.size);
        await expect(profilePage.bookRowByTitle(bookA)).toBeVisible();
      });

      // ACT 1 (steps 5-6): delete Book A. Inline expects are guards on the dialog and alert, not the business result.
      await test.step('5. Click the delete icon for bookA; the dialog shows OK', async () => {
        await profilePage.openDeleteDialog(bookA);
        await expect(profilePage.deleteConfirmationDialog).toBeVisible();
        await expect(profilePage.deleteDialogOkButton).toBeVisible();
      });

      await test.step('6. Click OK; the alert is "Book deleted." and the dialog closes', async () => {
        const message = await profilePage.confirmDeletion();
        expect(message).toBe(bookAlerts.deleted);
        await expect(profilePage.deleteConfirmationDialog).toBeHidden();
      });

      // ASSERT 1 (step 7): Book A is really gone.
      await test.step('7. Read the books table; bookA rows = 0, total rows = 0', async () => {
        await expect(profilePage.bookRowByTitle(bookA)).toHaveCount(0);
        await expect(profilePage.bookRows).toHaveCount(0);
      });

      // ACT 2 (steps 8-10): find Book B in the catalog and add it.
      await test.step('8. Open /books; the catalog lists bookB', async () => {
        await bookStorePage.navigate('/books');
        await expect(bookStorePage.bookLinkByTitle(bookB)).toBeVisible();
      });

      await test.step('9. Click the title bookB; the URL query search = bookB isbn and the detail Title = bookB', async () => {
        await bookStorePage.clickBookByTitle(bookB);
        await expect(page).toHaveURL((url) => url.pathname === '/books' && url.searchParams.get('search') === bookBIsbn);
        await expect(bookDetailPage.bookInfoBlock).toBeVisible();
        await expect(bookDetailPage.titleValue).toHaveText(bookB);
      });

      await test.step('10. Click "Add To Your Collection"; the alert is "Book added to your collection."', async () => {
        const message = await bookDetailPage.addToCollection();
        expect(message).toBe(bookAlerts.added);
      });

      // ASSERT 2 (step 11): the collection now holds only Book B (the replacement).
      // Postcondition (teardown) runs after this test in the createdBook/cleanBookshelf fixtures.
      await test.step('11. Open /profile; bookB row present, bookA rows = 0, total rows = 1', async () => {
        await profilePage.navigate('/profile');
        await expect(profilePage.bookRowByTitle(bookB)).toBeVisible();
        await expect(profilePage.bookRowByTitle(bookA)).toHaveCount(0);
        await expect(profilePage.bookRows).toHaveCount(singleBookCollection.size);
      });
    },
  );
});
