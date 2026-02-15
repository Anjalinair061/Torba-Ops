import { Page, Locator } from '@playwright/test';

export class LoginPage {
    readonly page: Page;
    readonly profileIcon: Locator;
    readonly profileMenu: Locator;
    readonly usernameInput: Locator;
    readonly passwordInput: Locator;
    readonly loginButton: Locator;


    constructor(page: Page) {
        this.page = page;
        this.profileIcon = page.getByAltText('User Icon');
        this.profileMenu = page.locator('#login_menu');
        this.usernameInput = page.locator('#login');
        this.passwordInput = page.locator('#password');
        this.loginButton = page.getByRole('button', { name: 'Log in' });

    }

    async login(user: string, pass: string) {
        await this.profileIcon.click();
        await this.profileMenu.click();
        await this.usernameInput.fill(user);
        await this.passwordInput.fill(pass);
        await this.loginButton.click();
        const toggle = this.page.locator('a.o_frontend_to_backend_apps_btn');
        await toggle.waitFor({ state: 'visible', timeout: 15000 });

        // 3. Perform the click
        // We use { force: true } to click through the 'Neutralized' banner if needed
        await toggle.dispatchEvent('click');

        // 4. Verify we are now in the Backend Dashboard
        await this.page.waitForSelector('.o_home_menu', { timeout: 10000 });
    }
}
