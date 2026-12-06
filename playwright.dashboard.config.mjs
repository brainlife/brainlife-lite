/* eslint-env node */
import { defineConfig } from '@playwright/test';

// Browser check of the project dashboard against fixtures (no backend). How to run: header of e2e/dashboard/dashboard.spec.mjs.
export default defineConfig({
    testDir: './e2e/dashboard',
    testMatch: 'dashboard.spec.mjs',
    workers: 1,
    timeout: 240000,
    expect: { timeout: 15000 },
    reporter: 'list',
    use: {
        baseURL: 'http://127.0.0.1:5180',
        actionTimeout: 15000,
        launchOptions: process.env.PW_BROWSER_PATH ? { executablePath: process.env.PW_BROWSER_PATH } : {},
    },
    webServer: {
        command: 'npm run dev -- --host 127.0.0.1 --port 5180',
        url: 'http://127.0.0.1:5180',
        reuseExistingServer: !process.env.CI,
        timeout: 120000,
    },
});
