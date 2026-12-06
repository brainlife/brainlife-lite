// Live preview of the project dashboard with the fixture data (no backend):
//   npm run dev -- --host 127.0.0.1 --port 5180   (in another terminal)
//   node e2e/dashboard/live.mjs
// Opens Chrome on the project Overview; close the window to stop.
import { chromium } from '@playwright/test';
import { PROJECT, FAKE_JWT, mockApi } from './mock-api.mjs';

const browser = await chromium.launch({ headless: false, channel: process.env.PW_CHANNEL ?? 'chrome' });
const context = await browser.newContext({ viewport: null });
await context.addInitScript((jwt) => {
    try {
        localStorage.setItem('jwt', jwt);
    } catch {
        // sandboxed report iframe has no storage
    }
}, FAKE_JWT);
await mockApi(context);
const page = await context.newPage();
await page.goto(`http://127.0.0.1:5180/projects/${PROJECT}`);
browser.on('disconnected', () => process.exit(0));
