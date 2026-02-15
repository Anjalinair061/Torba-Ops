import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './tests',
    fullyParallel: false, // Set to false to help with sequential flows
    workers: 1,           // Ensure one test runs at a time
    projects: [
        {
            name: 'inventory',
            testMatch: /inventory.spec.ts/,
        },
        {
            name: 'purchase',
            testMatch: /purchase.spec.ts/,
            dependencies: ['inventory'], // This is the magic line
        },
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],// Set to false if tests depend on shared state (like Odoo products)
    reporter: 'html',

    /* 1. Increase the global timeout for long E2E flows */
    timeout: 90000,

    /* 2. Increase the expectation timeout (e.g., for toHaveText) */
    expect: {
        timeout: 10000,
    },

    use: {
        /* 3. Increase navigation timeout specifically for slow staging URLs */
        navigationTimeout: 45000,
        actionTimeout: 15000,

        trace: 'on-first-retry',
        screenshot: 'on',
        video: 'on-first-retry', // Helpful for debugging "Loading..." hangs
    },

});
