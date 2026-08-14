import { expect, test } from '@playwright/test';

test('a shopper can add, update, remove, and total cart items', async ({ page }) => {
  const cartId = `e2e-${Date.now()}`;
  await page.goto(`/?cartId=${cartId}`);

  await expect(page.getByText('Loading cart...')).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Your Shopping Cart' })).toBeVisible();
  await expect(page.locator('#subtotal')).toHaveText('₹10,997');

  const keyboardItem = page.locator('.cart-item', { hasText: 'Mechanical Keyboard' });
  await keyboardItem.getByRole('button', { name: 'Increase quantity' }).click();
  await expect(keyboardItem.getByText('2', { exact: true })).toBeVisible();
  await expect(page.locator('#subtotal')).toHaveText('₹15,996');

  const monitorCard = page.locator('.product-card', { hasText: '4K Monitor' });
  await monitorCard.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.locator('.cart-item', { hasText: '4K Monitor' })).toBeVisible();

  await keyboardItem.getByRole('button', { name: 'Remove' }).click();
  await expect(keyboardItem).toBeHidden();
});
