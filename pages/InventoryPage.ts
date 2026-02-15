import { Page, Locator, expect } from '@playwright/test';

export class InventoryPage {
    readonly page: Page;
    readonly inventoryIcon: Locator;
    readonly searchInput: Locator;
    readonly updateQuantityButton: Locator;
    readonly newAdjustmentButton: Locator;
    readonly applyButton: Locator;
    readonly productsMenuDropdown: Locator;
    readonly productsItem: Locator;
    readonly createButton: Locator;
    readonly saveButton: Locator;
    readonly productNameInput: Locator;
    readonly torbaButton: Locator;
    readonly sellOnTorba: Locator;

    constructor(page: Page) {
        this.page = page;
        this.inventoryIcon = page.locator('a.o_menuitem:has-text("Inventory")');
        this.productsMenuDropdown = page.locator('button[data-menu-xmlid="stock.menu_stock_inventory_control"]');
        this.productsItem = page.locator('a[data-menu-xmlid="stock.menu_product_variant_config_stock"]');
        this.searchInput = this.page.locator('input.o_searchview_input');
        this.updateQuantityButton = this.page.getByRole('button', { name: 'Update Quantity' });
        this.newAdjustmentButton = this.page.getByRole('button', { name: 'New' });
        this.applyButton = page.locator('button[name="action_apply_inventory"], button[name="action_view_stock_moves"]').first();
        this.productsMenuDropdown = page.locator('button[data-menu-xmlid="stock.menu_stock_inventory_control"]');
        this.productsItem = page.locator('a[data-menu-xmlid="stock.menu_product_variant_config_stock"]');
        this.createButton = page.getByRole('button', { name: 'New' });
        this.saveButton = page.locator('button').filter({ has: page.locator('i.fa-cloud-upload') });
        this.productNameInput = page.locator('#name_0');
        this.torbaButton = page.locator('a[name="torba"]');
        this.sellOnTorba = page.locator('#sell_on_torba_0');

    }

    async navigateToInventory() {
        await this.inventoryIcon.click();
        await expect(this.searchInput).toBeVisible();
    }

    async createProduct(productName: string) {
        await this.productsMenuDropdown.click();
        await this.productsItem.click();
        await this.createButton.click();
        await this.productNameInput.scrollIntoViewIfNeeded();
        await expect(this.productNameInput).toBeVisible({ timeout: 10000 });
        await this.productNameInput.fill(productName);
        await this.torbaButton.click();
        await this.sellOnTorba.check();
        await this.saveButton.click();

    }
    async findProduct(productName: string) {

        await this.productsMenuDropdown.click();
        await this.productsItem.click();

        const searchBar = this.page.getByPlaceholder('Search...');
        await searchBar.waitFor({ state: 'visible', timeout: 15000 });

        await searchBar.fill(productName);
        await this.page.keyboard.press('Enter');

        // 1. Wait for pager '1-1' to ensure Odoo has filtered the results
        await this.page.locator('.o_pager_value').getByText('1-1').waitFor({ state: 'visible' });

        // 2. Locate the specific card that HAS the product name inside its title
        // By using the inner selector, we avoid "exact match" failures on the container
        const productCard = this.page.locator('.oe_kanban_global_click').filter({
            has: this.page.locator('.o_kanban_record_title', { hasText: productName })
        }).first();

        // 3. Assertion: Playwright will retry this until the card is actionable
        await expect(productCard).toBeVisible({ timeout: 15000 });

        // 4. Click to open details
        await productCard.click();
    }

    // async findProduct(productName: string) {
    //     // 1. Click the 'Products' parent menu
    //     await this.productsMenuDropdown.click();
    //     await this.productsItem.click();
    //     const searchBar = this.page.getByPlaceholder('Search...');


    //     // 1. Click and Clear to ensure focus
    //     await searchBar.click();
    //     // 2. Type like a human (100ms delay between keys)

    //     await searchBar.fill(productName);

    //     // 3. Give Odoo a tiny moment to register the full string before hitting Enter
    //     await this.page.keyboard.press('Enter');
    //     await this.page.locator('.o_pager_value').getByText('1-1').waitFor({ state: 'visible' });

    //     // 4. Wait for the result to actually appear
    //     const productCard = this.page.locator('.o_kanban_record, .oe_kanban_card').filter({
    //         has: this.page.locator('.o_kanban_record_title', { hasText: productName })
    //     }).first();

    //     await expect(productCard).toBeVisible({ timeout: 15000 });
    //     await productCard.click();
    // }

    async updateStock(productName: string, quantity: string) {
        await this.updateQuantityButton.click();
        await this.newAdjustmentButton.click();

        // 1. Find the specific row for this product to avoid "Strict Mode" errors
        const productRow = this.page.locator('tr').filter({ hasText: productName }).first();

        // 2. Target the cell. Note: the row might have changed to an input row.
        const targetCell = productRow.locator('td[name="inventory_quantity_auto_apply"]');
        await targetCell.click();

        // 3. Input handling: wait for the Odoo-generated input box
        const inputField = targetCell.locator('input');
        await inputField.waitFor({ state: 'visible' });

        // Clear existing value if necessary before filling
        await inputField.fill(quantity);

        // 4. Commit the change
        await this.page.keyboard.press('Enter');

        // Ensure the Apply button is visible/clickable before proceeding
        await this.applyButton.waitFor({ state: 'visible' });
        await this.applyButton.click();
    }

    async clickInventoryCell(productName: string) {
        // 1. Find the row that contains your specific product name
        const row = this.page.locator('tr').filter({ hasText: productName });

        // 2. Find the specific cell in that row by its 'name' attribute
        const cell = row.locator('td[name="inventory_quantity_auto_apply"]');

        // 3. Odoo cells often need a double click to activate the input field
        await cell.dblclick();

        // OR if a single click is all that's needed, use dispatchEvent to bypass overlays
        // await cell.dispatchEvent('click');
    }
}