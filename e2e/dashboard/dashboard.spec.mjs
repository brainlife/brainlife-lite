import { test, expect } from '@playwright/test';
import { copyFileSync, mkdirSync } from 'node:fs';
import { PROJECT, FAKE_JWT, mockApi } from './mock-api.mjs';
import path from 'node:path';

const ROOT = path.join(import.meta.dirname, '..', '..');
const SHOTS = path.join(ROOT, 'test-results', 'dashboard-screenshots');
const DOC_SHOTS_DIR = path.join(ROOT, 'docs', 'screenshots', 'dashboard');
const DOC_SHOTS = new Set([
    'desktop-light-99-full-page',
    'desktop-dark-99-full-page',
    'wide-light-99-full-page',
    'phone-light-99-full-page',
    'desktop-light-00-overview-top',
    'desktop-light-10-tracts-profile-split-group',
    'desktop-light-20-roi-split-group',
    'desktop-light-22-roi-split-age',
    'desktop-light-30-connectivity-split-group',
    'desktop-light-51-reports-drawer',
]);

const shotFile = (name) => {
    mkdirSync(SHOTS, { recursive: true });
    return path.join(SHOTS, `${name}.png`);
};

function keepDocShot(name) {
    if (process.env.UPDATE_DOC_SHOTS !== '1' || !DOC_SHOTS.has(name)) return;
    mkdirSync(DOC_SHOTS_DIR, { recursive: true });
    copyFileSync(shotFile(name), path.join(DOC_SHOTS_DIR, `${name}.png`));
}

const card = (page, title) =>
    page
        .locator('.MuiPaper-root')
        .filter({ has: page.getByRole('heading', { name: title, exact: true }) })
        .first();

async function settle(page, ms = 700) {
    await page.waitForTimeout(ms);
}

async function pick(page, scope, label, option) {
    await scope.getByLabel(label, { exact: true }).first().click();
    await page.getByRole('option', { name: option, exact: true }).click();
    await settle(page, 400);
}

async function split(page, column) {
    await page.getByLabel('Split by', { exact: true }).click();
    await page.getByRole('option', { name: column, exact: true }).click();
    await settle(page, 500);
}

const setups = [
    { name: 'desktop-light', viewport: { width: 1440, height: 900 }, colorScheme: 'light' },
    { name: 'desktop-dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark' },
    { name: 'phone-light', viewport: { width: 390, height: 844 }, colorScheme: 'light' },
    { name: 'wide-light', viewport: { width: 1920, height: 1080 }, colorScheme: 'light', fullPageOnly: true },
];

async function expectLandingSections(page) {
    for (const name of ['About', 'Citations', 'Related Articles (0)', 'Resources', 'Data Agreements']) {
        const heading = page.getByText(name, { exact: true }).first();
        await heading.scrollIntoViewIfNeeded();
        await expect(heading).toBeVisible();
    }
    await expect(page.getByText('Synthetic data.', { exact: true })).toBeVisible();
    for (const name of ['Admins', 'Members', 'Guests'])
        await expect(page.getByText(name, { exact: true })).toBeVisible();
    await expect(page.getByText('Multi-site DWI study').first()).toBeVisible();
}

async function fullPage(page, name) {
    for (let y = 0; y < 12000; y += 600) {
        await page.evaluate((top) => window.scrollTo(0, top), y);
        await page.waitForTimeout(100);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await settle(page, 1500);
    await page.screenshot({ path: shotFile(name), fullPage: true });
    keepDocShot(name);
}

for (const setup of setups) {
    test(`dashboard ${setup.name}`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: setup.viewport, colorScheme: setup.colorScheme });
        await context.addInitScript((jwt) => {
            try {
                localStorage.setItem('jwt', jwt);
                if (window.innerWidth < 600) localStorage.setItem('sidenav-expanded-state', 'false');
            } catch {
                // sandboxed report iframe has no storage
            }
        }, FAKE_JWT);
        await mockApi(context);
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        const allUsersRequests = [];
        page.on('request', (r) => r.url().includes('/service/usage') && allUsersRequests.push(r.url()));
        const shot = async (name, locator) => {
            await settle(page, 500);
            await (locator ?? page).screenshot({ path: shotFile(`${setup.name}-${name}`) });
            keepDocShot(`${setup.name}-${name}`);
        };

        page.on('console', (m) => process.env.DBG && console.log('console', m.type(), m.text().slice(0, 200)));
        page.on('requestfailed', (r) => process.env.DBG && console.log('failed', r.url()));
        page.on('response', (r) => process.env.DBG && r.status() >= 400 && console.log(r.status(), r.url()));
        await page.goto(`/projects/${PROJECT}`);
        await expect(page.getByText('Data in this project', { exact: true })).toBeVisible({ timeout: 30000 });
        await expect(page.getByLabel('Split by', { exact: true })).toBeVisible({ timeout: 30000 });
        for (let y = 0; y < 12000; y += 400) {
            await page.evaluate((top) => window.scrollTo(0, top), y);
            await page.waitForTimeout(100);
        }
        for (const t of ['Participants', 'Reports', 'Coverage', 'Tract profiles', 'ROI statistics', 'Connectivity'])
            await card(page, t).scrollIntoViewIfNeeded();
        await settle(page, 1500);
        await page.evaluate(() => window.scrollTo(0, 0));
        await expectLandingSections(page);
        if (setup.fullPageOnly) {
            await split(page, 'group');
            await fullPage(page, `${setup.name}-99-full-page`);
            expect(errors, errors.join('\n')).toEqual([]);
            await context.close();
            return;
        }
        await page.evaluate(() => window.scrollTo(0, 0));
        await shot('00-overview-top', page);
        for (const name of [
            'Data in this project',
            'Runs, last 30 days',
            'Compute used, last 30 days',
            'Derivatives',
            'Processing',
        ])
            await expect(page.getByText(name, { exact: true }).first()).toBeVisible();
        await expect(page.getByText(/^\d+ running · \d+ failed · \d+ needs? action$/)).toBeVisible();
        await expect(page.getByRole('link', { name: 'Open Processing' })).toHaveAttribute(
            'href',
            `/projects/${PROJECT}/processing`
        );
        for (const removed of ['Runs per month', 'Needs attention', 'Latest runs', 'Apps used in this project'])
            await expect(page.getByText(removed, { exact: true })).toHaveCount(0);
        expect(allUsersRequests).toEqual([]);

        const run = async (suffix) => {
            const tract = card(page, 'Tract profiles');
            await expect(tract.getByRole('button', { name: 'Small multiples' })).toHaveCount(0);
            await shot(`10-tracts-profile${suffix}`, tract);

            const roi = card(page, 'ROI statistics');
            await expect(roi.getByText(/^All ROIs by median \(\d+\)$/)).toBeVisible();
            await expect(roi.locator('.js-plotly-plot')).toHaveCount(1);
            await shot(`20-roi${suffix}`, roi);

            const conn = card(page, 'Connectivity');
            await expect(conn.locator('.js-plotly-plot')).toHaveCount(1);
            await shot(`30-connectivity${suffix}`, conn);
            if (suffix === '-split-group') {
                await conn.getByRole('button', { name: 'Median', exact: true }).click();
                await settle(page, 600);
                await shot(`32-connectivity-median${suffix}`, conn);
                await conn.getByRole('button', { name: 'Group difference', exact: true }).click();
            }

            const phenotypes = card(page, 'Participants');
            await expect(phenotypes.getByText('Phenotypes', { exact: true })).toBeVisible();
            await shot(`40-participants${suffix}`, phenotypes);
            await pick(page, phenotypes, 'Column', 'bdi_total');
            await shot(`41-phenotypes-numeric${suffix}`, phenotypes);
            await pick(page, phenotypes, 'Column', 'severity');
            await shot(`42-phenotypes-categorical${suffix}`, phenotypes);
            await shot(`50-reports-strip${suffix}`, card(page, 'Reports'));
            const coverage = card(page, 'Coverage');
            await expect(coverage.locator('.js-plotly-plot')).toHaveCount(1);
            await shot(`60-coverage${suffix}`, coverage);
        };

        await run('');

        const reports = card(page, 'Reports');
        await reports.getByLabel('Find subject').fill('05');
        await page.getByRole('option', { name: '05', exact: true }).click();
        await expect(page.locator('iframe[title]')).toBeVisible({ timeout: 15000 });
        await settle(page, 1000);
        await shot('51-reports-drawer', page);
        await page.getByLabel('Close report').click();
        await settle(page, 600);

        await split(page, 'group');
        await run('-split-group');
        await fullPage(page, `${setup.name}-99-full-page`);

        await split(page, 'age');
        await shot('11-tracts-profile-split-age', card(page, 'Tract profiles'));
        await shot('22-roi-split-age', card(page, 'ROI statistics'));
        await shot('33-connectivity-split-age', card(page, 'Connectivity'));

        expect(errors, errors.join('\n')).toEqual([]);
        await context.close();
    });
}

test('dashboard signed out, participants refused', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await mockApi(context);
    let participantRequests = 0;
    // registered after mockApi, so it takes precedence for this path
    await context.route(new RegExp(`/api/warehouse/participant/${PROJECT}$`), (route) => {
        participantRequests++;
        return route.fulfill({ status: 401, contentType: 'application/json', body: '{"message":"unauthorized"}' });
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`/projects/${PROJECT}`);
    await expect(page.getByText('Data in this project', { exact: true })).toBeVisible({ timeout: 30000 });
    await expect(page.getByText('About', { exact: true }).first()).toBeVisible();
    await settle(page, 6000);
    await expect(page.getByText('Data in this project', { exact: true })).toBeVisible();
    expect(participantRequests).toBeLessThanOrEqual(1);
    await expect(page.getByRole('heading', { name: 'Participants', exact: true })).toHaveCount(0);
    expect(errors, errors.join('\n')).toEqual([]);
    await context.close();
});
