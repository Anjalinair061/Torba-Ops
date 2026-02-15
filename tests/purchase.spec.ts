import { test } from '@playwright/test';

test('Create Purchase Order', async ({ page }) => {
    const productName = process.env.SHARED_PRODUCT_NAME;

    if (!productName) {
        throw new Error("Product name was not passed from Inventory test!");
    }

    await page.goto('/web#menu_id=purchase');
    await page.getByRole('button', { name: 'New' }).click();

    // Use the global name to select the product
    const productInput = page.locator('div[name="product_id"] input');
    await productInput.fill(productName);
    await page.locator('.o-autocomplete--dropdown-item', { hasText: productName }).click();
});