import { test, expect } from '@playwright/test';

test.describe('TODO App', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display the heading', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'TODO App' })).toBeVisible();
  });

  test('should add a new todo', async ({ page }) => {
    await page.getByTestId('todo-title-input').fill('Buy groceries');
    await page.getByTestId('todo-submit-btn').click();

    await expect(page.getByTestId('todo-item')).toBeVisible();
    await expect(page.getByTestId('todo-title')).toHaveText('Buy groceries');
  });

  test('should add a todo with description', async ({ page }) => {
    await page.getByTestId('todo-title-input').fill('Meeting');
    await page.getByTestId('todo-description-input').fill('At 3pm');
    await page.getByTestId('todo-submit-btn').click();

    await expect(page.getByTestId('todo-description')).toHaveText('At 3pm');
  });

  test('should toggle todo completion', async ({ page }) => {
    await page.getByTestId('todo-title-input').fill('Test toggle');
    await page.getByTestId('todo-submit-btn').click();

    await page.getByTestId('todo-checkbox').click();
    await expect(page.getByTestId('todo-title')).toHaveClass(/line-through/);
  });

  test('should delete a todo', async ({ page }) => {
    await page.getByTestId('todo-title-input').fill('To be deleted');
    await page.getByTestId('todo-submit-btn').click();

    await page.getByTestId('todo-delete-btn').click();
    await expect(page.getByTestId('todo-item')).not.toBeVisible();
  });

  test('should edit a todo', async ({ page }) => {
    await page.getByTestId('todo-title-input').fill('Original title');
    await page.getByTestId('todo-submit-btn').click();

    await page.getByTestId('todo-edit-btn').click();
    await page.getByTestId('todo-edit-title').clear();
    await page.getByTestId('todo-edit-title').fill('Updated title');
    await page.getByTestId('todo-save-btn').click();

    await expect(page.getByTestId('todo-title')).toHaveText('Updated title');
  });

  test('should filter todos', async ({ page }) => {
    await page.getByTestId('todo-title-input').fill('Active todo');
    await page.getByTestId('todo-submit-btn').click();

    await page.getByTestId('todo-title-input').fill('Completed todo');
    await page.getByTestId('todo-submit-btn').click();

    // Complete the second todo
    const checkboxes = page.getByTestId('todo-checkbox');
    await checkboxes.nth(1).click();

    // Filter: Active
    await page.getByTestId('filter-active').click();
    await expect(page.getByTestId('todo-item')).toHaveCount(1);
    await expect(page.getByTestId('todo-title')).toHaveText('Active todo');

    // Filter: Completed
    await page.getByTestId('filter-completed').click();
    await expect(page.getByTestId('todo-item')).toHaveCount(1);
    await expect(page.getByTestId('todo-title')).toHaveText('Completed todo');

    // Filter: All
    await page.getByTestId('filter-all').click();
    await expect(page.getByTestId('todo-item')).toHaveCount(2);
  });

  test('should show empty state message', async ({ page }) => {
    await expect(page.getByTestId('empty-message')).toBeVisible();
    await expect(page.getByTestId('empty-message')).toHaveText(
      'No todos yet. Add one above!',
    );
  });
});
