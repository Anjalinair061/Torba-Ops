import { Page, Locator, expect } from '@playwright/test';
import { env } from 'process';

export class websitePage {
    readonly page: Page;
    readonly signInButton: Locator;
    readonly emailLabel: Locator;
    readonly passwordLabel: Locator;
    readonly submitButton: Locator;
    readonly searchInput: Locator;
    readonly addToCartIcons: Locator;
    readonly viewCartBtn: Locator;
    readonly proceedToCheckoutButton: Locator;
    readonly payNowButton: Locator;
    readonly cvvInput: Locator;
    readonly payButton: Locator;
    readonly successMessage: Locator;
    readonly checkoutBtn: Locator;
    readonly checkoutForm: Locator;

    constructor(page: Page) {
        this.page = page;
        this.signInButton = page.getByRole('button', { name: 'Sign In', exact: true }).first();
        this.passwordLabel = page.locator('input[name="password"]')
        this.emailLabel = page.locator('//input[@placeholder=\'Email or Phone Number\']');
        this.submitButton = page.locator('button[type="submit"]');
        this.searchInput = page.getByRole('textbox', { name: 'Looking for Something?' });
        this.addToCartIcons = this.page.locator("img[alt='add to cart']");
        this.viewCartBtn = this.page.locator('button:has-text("View Cart")').first();
        this.proceedToCheckoutButton = page.getByText('Proceed to checkout', { exact: true });
        this.payNowButton = page.getByRole('button', { name: 'Pay Now', exact: true });
        this.payButton = this.page.locator('#btnPay');
        this.checkoutBtn = this.page.locator('button:has-text("Proceed to checkout")').first();
        this.successMessage = page.getByText(/sign in successful/i);
        this.checkoutForm = this.page.locator('//button[span[text()="Pay Now"]]');
        this.cvvInput = this.page.locator('input[placeholder="رقم CVV"]');
    }

    async navigateToLogin() {
        await this.page.locator('text=Loading...').waitFor({ state: 'detached', timeout: 15000 });
        await this.signInButton.waitFor({ state: 'visible' });
        await this.signInButton.click();
    }

    async websiteLogin(username: string, password: string) {

        await this.passwordLabel.fill(password);
        await this.emailLabel.fill(username);
        await this.submitButton.click();
        await expect(this.successMessage).toBeVisible();
    }

    async searchProduct(productName: string) {
        await this.searchInput.fill(productName);
        await this.searchInput.press('Enter');
        await expect(productName).toBeTruthy();
    }

    async addToCart(productName: string) {
        // Wait until first Add to Cart icon is visible
        await this.addToCartIcons.first().waitFor({ state: 'visible' });
        await this.addToCartIcons.first().click();
    }

    async viewCart() {
        await this.viewCartBtn.waitFor({ state: 'visible' });
        await this.viewCartBtn.click();
        await this.page.waitForTimeout(500);
        await expect(this.proceedToCheckoutButton).toBeVisible();

    }

    async checkout() {
        await this.checkoutBtn.waitFor({ state: 'visible' });
        await this.checkoutBtn.click();
        await this.page.locator('text=Loading...').waitFor({ state: 'detached' });
        await this.checkoutForm.waitFor({ state: 'visible', timeout: 15000 });
        await this.checkoutForm.click();

        await this.cvvInput.waitFor({ state: 'visible', timeout: 15000 });

        await this.cvvInput.fill(process.env.CARD_CVV!);

        // Click Pay Now
        await this.payButton.waitFor({ state: 'visible', timeout: 30000 });
        await expect(this.payButton).toBeEnabled();
        await this.payButton.click();
        const orderNumberLabel = this.page.getByText('Order Number');
        await expect(orderNumberLabel).toBeVisible({ timeout: 15000 });
    }
}