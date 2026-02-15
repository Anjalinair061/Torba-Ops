import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { websitePage } from '../pages/websitePage';
import * as dotenv from 'dotenv';
dotenv.config();

test('Odoo Security & Navigation Test', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    // 1. Setup Unique Identity
    const uniqueId = Date.now();
    const PRODUCT_NAME = `Test_Bot_${uniqueId}`;

    // 1. Go to site
    await page.goto(process.env.BASE_URL!);

    // 2. Use the Page Object to Login
    await loginPage.login(process.env.ODOO_USER!, process.env.ODOO_PASS!);

    // 3. Navigate to Inventory
    await inventoryPage.navigateToInventory();
});

test('Inventory E2E: Creation to Purchase Deduction', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const loginPage = new LoginPage(page);
    const website = new websitePage(page);

    // 1. Setup Unique Identity
    const uniqueId = Date.now();
    const PRODUCT_NAME = `Test_Bot_${uniqueId}`;
    process.env.SHARED_PRODUCT_NAME = PRODUCT_NAME;

    // 2. Login & Create
    await page.goto(process.env.BASE_URL!);
    await loginPage.login(process.env.ODOO_USER!, process.env.ODOO_PASS!);

    await inventoryPage.navigateToInventory();
    await inventoryPage.createProduct(PRODUCT_NAME);

    // 3. Set Initial Stock
    // Since createProduct ends in the dashboard, we navigate back
    await inventoryPage.findProduct(PRODUCT_NAME);
    await inventoryPage.updateStock(PRODUCT_NAME, "10");

    // Shop & Purchase from the website 
    await page.goto(process.env.WEBSITE_URL!, {
        waitUntil: 'domcontentloaded',
    });
    const signInBtn = page.getByRole('button', { name: 'Sign In', exact: true }).first();

    await signInBtn.waitFor({ state: 'visible', timeout: 30000 });
    await website.navigateToLogin();
    await website.websiteLogin(process.env.WEBSITE_EMAIL!, process.env.WEBSITE_PASSWORD!);
    await website.searchProduct(PRODUCT_NAME);
    await website.addToCart(PRODUCT_NAME);
    await website.viewCart();
    await website.checkout();

    // // 5. Verify Deduction
    // 5. Verify Deduction
    // Navigate directly to the Odoo Home Menu instead of relying on a toggle button
    await page.goto(`${process.env.BASE_URL!}/web#home`);

    // 1. Wait for the Odoo main dashboard (App Switcher) to load
    // This icon is universally present in Odoo backend (ref e6 in your very first snapshots)s
    const homeMenu = page.locator('a.o_menuitem:has-text("Inventory"), .o_app_icon[data-menu-xmlid="stock.menu_stock_root"]');
    await homeMenu.waitFor({ state: 'visible', timeout: 15000 });

    // 2. Go to Inventory
    await inventoryPage.navigateToInventory();
    await page.reload({ waitUntil: 'load' });


    // 3. Find the product and verify the reserved quantity
    await page.locator('button[data-menu-xmlid="stock.menu_stock_inventory_control"]').click();
    await page.locator('a[data-menu-xmlid="stock.menu_product_variant_config_stock"]').click();
    const searchBar = await page.getByRole('searchbox');


    await searchBar.fill(PRODUCT_NAME);
    await page.keyboard.press('Enter');

    const productCard = page.locator('.oe_kanban_card', { hasText: 'Test_Bot_1770884096428' });
    await expect(productCard).toBeVisible();

    await productCard.click({ delay: 100 });

    const statButton = page.locator('button[name="action_update_quantity_on_hand"]').locator('.o_kanban_record_title');
    await statButton.click({ force: true });

    const row = page.locator('tr', { hasText: 'Test_Bot_1770884096428' });
    const reservedQty = row.locator('td[name="reserved_quantity"]');
    // Web-first assertion will automatically retry until the database updates
    await expect(reservedQty.first()).toHaveText('1.000', { timeout: 10000 });
});
