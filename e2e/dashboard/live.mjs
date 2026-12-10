import { chromium } from '@playwright/test';
import dotenv from 'dotenv';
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
dotenv.config({ path: `.env.${process.env.NODE_ENV || 'development'}` });
await page.goto(`http://localhost:${process.env.VITE_PORT ?? 5173}/projects/${PROJECT}`);
browser.on('disconnected', () => process.exit(0));
