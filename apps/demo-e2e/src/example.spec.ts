import { test, expect } from '@playwright/test';

test('redirects to the editor page and renders CodeMirror', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveURL(/\/editor$/);
  await expect(page.locator('h1')).toContainText('ngx-codemirror demo');
  await expect(page.locator('ngx-code-mirror-editor .cm-editor')).toBeVisible();
});
