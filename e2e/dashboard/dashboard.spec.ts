import { test, expect, type Locator, type Page } from '@playwright/test';
import { copyFileSync, mkdirSync } from 'node:fs';
import { PROJECT, FAKE_JWT, mockApi } from './mock-api.ts';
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
const CARDS = ['Participants', 'Reports', 'Coverage', 'Tract profiles', 'ROI statistics', 'Connectivity'];

const shotFile = (name: string) => {
    mkdirSync(SHOTS, { recursive: true });
    return path.join(SHOTS, `${name}.png`);
};

function keepDocShot(name: string) {
    if (process.env.UPDATE_DOC_SHOTS !== '1' || !DOC_SHOTS.has(name)) return;
    mkdirSync(DOC_SHOTS_DIR, { recursive: true });
    copyFileSync(shotFile(name), path.join(DOC_SHOTS_DIR, `${name}.png`));
}

const card = (page: Page, title: string) => page.getByRole('region', { name: title, exact: true });

// Every API call is answered by the mock, so "no call in flight" means the page has all its data.
function trackApiCalls(page: Page) {
    let pending = 0;
    const isApi = (url: string) => new URL(url).pathname.includes('/api/');
    page.on('request', (r) => isApi(r.url()) && pending++);
    page.on('requestfinished', (r) => isApi(r.url()) && pending--);
    page.on('requestfailed', (r) => isApi(r.url()) && pending--);
    return () => pending;
}

const nextFrames = (page: Page) =>
    page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(null))))
    );

// Loaded: no API call in flight, checked twice around a render so a call started by that render counts (a card shows
// its skeleton only while its call is out), then two frames for the plots to draw.
async function settled(page: Page, pendingApiCalls: () => number) {
    await expect.poll(pendingApiCalls).toBe(0);
    await nextFrames(page);
    await expect.poll(pendingApiCalls).toBe(0);
    await nextFrames(page);
}

// Results cards mount only near the viewport (LazyMount): scroll a screen at a time until the card exists.
async function revealCard(page: Page, title: string) {
    const target = card(page, title);
    for (let step = 0; step < 40 && (await target.count()) === 0; step++) {
        await page.evaluate(() => window.scrollBy(0, window.innerHeight));
        await nextFrames(page);
    }
    await target.scrollIntoViewIfNeeded();
    return target;
}

const setups = [
    { name: 'desktop-light', viewport: { width: 1440, height: 900 }, colorScheme: 'light' as const },
    { name: 'desktop-dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark' as const },
    { name: 'phone-light', viewport: { width: 390, height: 844 }, colorScheme: 'light' as const },
    { name: 'wide-light', viewport: { width: 1920, height: 1080 }, colorScheme: 'light' as const, fullPageOnly: true },
];

async function expectLandingSections(page: Page) {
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
        const pendingApiCalls = trackApiCalls(page);
        const errors: string[] = [];
        page.on('pageerror', (e) => errors.push(e.message));
        const allUsersRequests: string[] = [];
        page.on('request', (r) => r.url().includes('/service/usage') && allUsersRequests.push(r.url()));

        const loadAllCards = async () => {
            for (const title of CARDS) {
                await revealCard(page, title);
                await settled(page, pendingApiCalls);
            }
            await page.evaluate(() => window.scrollTo(0, 0));
        };
        const shot = async (name: string, locator?: Locator) => {
            await settled(page, pendingApiCalls);
            await (locator ?? page).screenshot({ path: shotFile(`${setup.name}-${name}`), animations: 'disabled' });
            keepDocShot(`${setup.name}-${name}`);
        };
        const fullPage = async (name: string) => {
            await loadAllCards();
            await settled(page, pendingApiCalls);
            await page.screenshot({ path: shotFile(name), fullPage: true, animations: 'disabled' });
            keepDocShot(name);
        };
        const pick = async (scope: Locator, label: string, option: string) => {
            await scope.getByLabel(label, { exact: true }).first().click();
            await page.getByRole('option', { name: option, exact: true }).click();
            await settled(page, pendingApiCalls);
        };
        const split = async (column: string) => {
            const splitBy = page.getByRole('combobox', { name: 'Split by', exact: true });
            await splitBy.click();
            await page.getByRole('option', { name: column, exact: true }).click();
            await expect(page.getByRole('listbox')).toHaveCount(0);
            await expect(splitBy).toHaveText(column);
            await settled(page, pendingApiCalls);
        };

        page.on('console', (m) => process.env.DBG && console.log('console', m.type(), m.text().slice(0, 200)));
        page.on('requestfailed', (r) => process.env.DBG && console.log('failed', r.url()));
        page.on('response', (r) => process.env.DBG && r.status() >= 400 && console.log(r.status(), r.url()));
        await page.goto(`/projects/${PROJECT}`);
        await expect(page.getByText('Data in this project', { exact: true })).toBeVisible({ timeout: 30000 });
        await expect(page.getByLabel('Split by', { exact: true })).toBeVisible({ timeout: 30000 });
        await loadAllCards();
        await expectLandingSections(page);
        if (setup.fullPageOnly) {
            await split('group');
            await fullPage(`${setup.name}-99-full-page`);
            expect(errors, errors.join('\n')).toEqual([]);
            await context.close();
            return;
        }
        await page.evaluate(() => window.scrollTo(0, 0));
        await shot('00-overview-top');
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

        const run = async (suffix: string) => {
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
                await expect(conn.getByRole('button', { name: 'Median', exact: true })).toHaveAttribute(
                    'aria-pressed',
                    'true'
                );
                await shot(`32-connectivity-median${suffix}`, conn);
                await conn.getByRole('button', { name: 'Group difference', exact: true }).click();
                await expect(conn.getByRole('button', { name: 'Group difference', exact: true })).toHaveAttribute(
                    'aria-pressed',
                    'true'
                );
            }

            const participants = card(page, 'Participants');
            await expect(participants.getByText('Phenotypes', { exact: true })).toBeVisible();
            await shot(`40-participants${suffix}`, participants);
            await pick(participants, 'Column', 'bdi_total');
            await shot(`41-phenotypes-numeric${suffix}`, participants);
            await pick(participants, 'Column', 'severity');
            await shot(`42-phenotypes-categorical${suffix}`, participants);
            await shot(`50-reports-strip${suffix}`, card(page, 'Reports'));
            const coverage = card(page, 'Coverage');
            await expect(coverage.locator('.js-plotly-plot')).toHaveCount(1);
            await shot(`60-coverage${suffix}`, coverage);
        };

        await run('');

        const reports = card(page, 'Reports');
        await reports.getByLabel('Find subject').fill('05');
        await page.getByRole('option', { name: '05', exact: true }).click();
        const report = page.frameLocator('iframe[title]');
        await expect(report.getByRole('heading', { name: 'Quality report for' }).first()).toBeVisible({
            timeout: 15000,
        });
        await expect(report.getByRole('img', { name: 'figure' })).toBeVisible();
        await shot('51-reports-drawer');
        await page.getByLabel('Close report').click();
        await expect(page.locator('iframe[title]')).toHaveCount(0);

        await split('group');
        await run('-split-group');
        await fullPage(`${setup.name}-99-full-page`);

        await split('age');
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
    const pendingApiCalls = trackApiCalls(page);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`/projects/${PROJECT}`);
    await expect(page.getByText('Data in this project', { exact: true })).toBeVisible({ timeout: 30000 });
    await expect(page.getByText('About', { exact: true }).first()).toBeVisible();
    // the results cards have rendered and every request they make has returned: a participants request would be in
    await revealCard(page, 'Coverage');
    await settled(page, pendingApiCalls);
    await expect(card(page, 'Coverage').locator('.js-plotly-plot')).toHaveCount(1);
    expect(participantRequests).toBe(0);
    await expect(page.getByRole('heading', { name: 'Participants', exact: true })).toHaveCount(0);
    expect(errors, errors.join('\n')).toEqual([]);
    await context.close();
});
