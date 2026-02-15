import { Page, Locator, expect } from '@playwright/test';

export class manufacturingPage {
    readonly page: Page;
    readonly searchInput: Locator;
    readonly orderButton: Locator;
    readonly purchaseIcon: Locator;
    readonly purchaseOrdersLink: Locator;
    readonly newButton: Locator;
    readonly vendorDropDown: Locator;
    readonly productInput: Locator;
    readonly product: Locator;
    readonly quantity: Locator;
    readonly saveButton: Locator;
    readonly confirmButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.purchaseIcon = page.locator('a[data-menu-xmlid="purchase.menu_purchase_root"]');
        this.searchInput = this.page.locator('input.o_searchview_input');
        this.orderButton = page.locator('button[data-menu-xmlid="purchase.menu_procurement_management"]');
        this.purchaseOrdersLink = page.locator('a[data-menu-xmlid="purchase.menu_purchase_form_action"]');
        this.newButton = page.getByRole('button', { name: 'New' });
        this.vendorDropDown = page.getByPlaceholder('Name, TIN, Email, or Reference');
        this.productInput = page.getByRole('button', { name: 'Add a product' });
        this.product = page.getByRole('combobox');
        this.quantity = page.locator('div[name="product_qty"] input');
        this.saveButton = page.getByLabel('Save manually');
        this.confirmButton = page.locator('#bid_confirm');
    }

    async navigateToPurchase() {
        await this.purchaseIcon.click();
        await expect(this.searchInput).toBeVisible();
    }

    async navigateToPO() {
        await this.orderButton.click();
        await this.purchaseOrdersLink.click();
    }

    async createPO(productName: string) {
        await this.newButton.click();
        await this.vendorDropDown.fill('Anjali');
        await this.productInput.click();
        await this.product.fill(productName);
        await this.quantity.fill("10");
        await this.confirmButton.click();
        await this.saveButton.click();
    }



}




