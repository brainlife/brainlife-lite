import { test, expect, type Browser, type Locator, type Page } from '@playwright/test';
import { copyFileSync, mkdirSync } from 'node:fs';
import { PROJECT, FAKE_JWT, mockApi } from './mock-api.ts';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SHOTS = path.join(ROOT, 'test-results', 'dashboard-screenshots');
const DOC_SHOTS_DIR = path.join(ROOT, 'docs', 'screenshots', 'dashboard');
const DOC_SHOTS = new Set([
    'desktop-light-99-full-page',
    'desktop-dark-99-full-page',
    'wide-light-99-full-page',
    'phone-light-99-full-page',
    'desktop-light-00-overview-top',
]);

const shotFile = (name: string) => {
    mkdirSync(SHOTS, { recursive: true });
    return path.join(SHOTS, `${name}.png`);
};

function keepDocShot(name: string) {
    if (process.env.UPDATE_DOC_SHOTS !== '1' || !DOC_SHOTS.has(name)) return;
    mkdirSync(DOC_SHOTS_DIR, { recursive: true });
    copyFileSync(shotFile(name), path.join(DOC_SHOTS_DIR, `${name}.png`));
}

const isApi = (url: string) => new URL(url).pathname.includes('/api/');

// Every API call is answered by the mock, so "no call in flight" means the page has all its data.
function trackApiCalls(page: Page) {
    let pending = 0;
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

interface Setup {
    name: string;
    viewport: { width: number; height: number };
    colorScheme: 'light' | 'dark';
}

const setups: Setup[] = [
    { name: 'desktop-light', viewport: { width: 1440, height: 900 }, colorScheme: 'light' },
    { name: 'desktop-dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark' },
    { name: 'phone-light', viewport: { width: 390, height: 844 }, colorScheme: 'light' },
];
const wideSetup: Setup = { name: 'wide-light', viewport: { width: 1920, height: 1080 }, colorScheme: 'light' };

// Plotly draws its svg once its lazily loaded chunk is in, which no API call tracks
const expectPlotDrawn = (figure: Locator) => expect(figure.locator('svg.main-svg').first()).toBeVisible();

// Participants card: plots of participants.tsv, then grouped by a column, then the phenotype section
async function checkParticipantsCard(page: Page, shot: (name: string, locator?: Locator) => Promise<void>) {
    const card = page.getByRole('region', { name: 'Participants' });
    await card.scrollIntoViewIfNeeded();
    for (const column of ['group', 'sex', 'age', 'moca'])
        await expectPlotDrawn(card.getByRole('figure', { name: `${column} plot` }));
    await expect(card.getByText('Subjects without a value: age: 3')).toBeVisible();
    await expect(card.getByText('Phenotypes', { exact: true })).toBeVisible();
    await shot('10-participants', card);

    await card.getByRole('combobox', { name: /Group by/ }).click();
    await page.getByRole('option', { name: 'sex', exact: true }).click();
    // groups are named by the sidecar Levels, as the sex plot names its bars
    const groups = card.getByRole('group', { name: 'Groups' });
    await expect(groups.getByText('Female (53)')).toBeVisible();
    await expect(groups.getByText('Male (27)')).toBeVisible();
    await card.getByRole('combobox', { name: /Session/ }).click();
    await page.getByRole('option', { name: '2', exact: true }).click();
    await expect(card.getByRole('combobox', { name: /Session/ })).toHaveText('2');
    await shot('11-participants-grouped', card);
}

async function expectLandingSections(page: Page) {
    for (const name of ['About', 'Citations', 'Resources', 'Data Agreements']) {
        const heading = page.getByText(name, { exact: true }).first();
        await heading.scrollIntoViewIfNeeded();
        await expect(heading).toBeVisible();
    }
    await expect(page.getByText('Synthetic data.', { exact: true })).toBeVisible();
    for (const name of ['Admins', 'Members', 'Guests'])
        await expect(page.getByText(name, { exact: true })).toBeVisible();
    await expect(page.getByText('Multi-site DWI study').first()).toBeVisible();
}

async function openDashboard(browser: Browser, setup: Setup) {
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
    // a refused or unmocked call would be retried and land between screenshots
    const failedApiCalls: string[] = [];
    page.on('response', (r) => isApi(r.url()) && r.status() >= 400 && failedApiCalls.push(`${r.status()} ${r.url()}`));
    const allUsersRequests: string[] = [];
    page.on('request', (r) => r.url().includes('/service/usage') && allUsersRequests.push(r.url()));

    const shot = async (name: string, locator?: Locator) => {
        await settled(page, pendingApiCalls);
        await (locator ?? page).screenshot({ path: shotFile(`${setup.name}-${name}`), animations: 'disabled' });
        keepDocShot(`${setup.name}-${name}`);
    };
    const fullPage = async (name: string) => {
        await settled(page, pendingApiCalls);
        await page.screenshot({ path: shotFile(name), fullPage: true, animations: 'disabled' });
        keepDocShot(name);
    };
    page.on('console', (m) => process.env.DBG && console.log('console', m.type(), m.text().slice(0, 200)));
    page.on('requestfailed', (r) => process.env.DBG && console.log('failed', r.url()));
    page.on('response', (r) => process.env.DBG && r.status() >= 400 && console.log(r.status(), r.url()));
    await page.goto(`/projects/${PROJECT}`);
    await expect(page.getByText('Data in this project', { exact: true })).toBeVisible({ timeout: 30000 });
    await expectLandingSections(page);
    return { context, page, shot, fullPage, errors, failedApiCalls, allUsersRequests };
}

for (const setup of setups) {
    test(`dashboard ${setup.name}`, async ({ browser }) => {
        const { context, page, shot, fullPage, errors, failedApiCalls, allUsersRequests } = await openDashboard(
            browser,
            setup
        );
        await page.evaluate(() => window.scrollTo(0, 0));
        await shot('00-overview-top');
        for (const name of [
            'Data in this project',
            'Runs, last 30 days',
            'Compute used, last 30 days',
            'Derivatives',
            'Data by datatype',
            'Apps used in this project',
            'Compute by resource',
        ])
            await expect(page.getByText(name, { exact: true }).first()).toBeVisible();
        const appsCard = page
            .locator('.MuiPaper-root')
            .filter({ has: page.getByRole('heading', { name: 'Apps used in this project', exact: true }) })
            .first();
        await expect(appsCard.getByText('TractSeg')).toBeVisible();
        const processingCounts = page.getByRole('group', { name: 'Processing' });
        for (const label of ['Running', 'Failed', 'Needs action'])
            await expect(processingCounts.getByRole('link', { name: new RegExp(`^\\d+\\s*${label}$`) })).toBeVisible();
        for (const removed of ['Runs per month', 'Needs attention', 'Latest runs', 'Related Articles (0)'])
            await expect(page.getByText(removed, { exact: true })).toHaveCount(0);
        await checkParticipantsCard(page, shot);

        await fullPage(`${setup.name}-99-full-page`);

        expect(allUsersRequests).toEqual([]);
        expect(errors, errors.join('\n')).toEqual([]);
        expect(failedApiCalls).toEqual([]);
        await context.close();
    });
}

test(`dashboard ${wideSetup.name}`, async ({ browser }) => {
    const { context, fullPage, errors, failedApiCalls } = await openDashboard(browser, wideSetup);
    await fullPage(`${wideSetup.name}-99-full-page`);
    expect(errors, errors.join('\n')).toEqual([]);
    expect(failedApiCalls).toEqual([]);
    await context.close();
});

test('dashboard signed out, makes no participants request', async ({ browser }) => {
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
    const tableRequests: string[] = [];
    page.on('request', (r) => r.url().includes('/api/warehouse/table/') && tableRequests.push(r.url()));
    const servedAmarettiCalls: string[] = [];
    page.on('response', (r) => r.url().includes('/api/amaretti/') && r.ok() && servedAmarettiCalls.push(r.url()));
    await page.goto(`/projects/${PROJECT}`);
    await expect(page.getByText('Data in this project', { exact: true })).toBeVisible({ timeout: 30000 });
    await expect(page.getByText('About', { exact: true }).first()).toBeVisible();
    // every request the page makes has returned: a participants request would be in
    await settled(page, pendingApiCalls);
    await expect(page.getByText('Data in this project', { exact: true })).toBeVisible();
    // ProjectPage only fetches participants for admins and members, so a signed-out visitor never asks
    expect(participantRequests).toBe(0);
    expect(tableRequests).toEqual([]);
    await expect(page.getByRole('region', { name: 'Participants' })).toHaveCount(0);
    expect(servedAmarettiCalls).toEqual([]);
    // the Hub cards and run tiles need the project's runs, which amaretti returns only to admins and members
    for (const title of ['Data by datatype', 'Apps used in this project', 'Compute by resource'])
        await expect(page.getByText(title, { exact: true })).toHaveCount(0);
    await expect(page.getByText('runs are not available to you', { exact: true })).toHaveCount(2);
    expect(errors, errors.join('\n')).toEqual([]);
    await context.close();
});

test('dashboard participants card, project without participants.tsv', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addInitScript((jwt) => localStorage.setItem('jwt', jwt), FAKE_JWT);
    await mockApi(context, { noParticipants: true });
    const page = await context.newPage();
    const pendingApiCalls = trackApiCalls(page);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`/projects/${PROJECT}`);
    const card = page.getByRole('region', { name: 'Participants' });
    await expect(card.getByText('This project has no participants.tsv yet.')).toBeVisible({ timeout: 30000 });
    await settled(page, pendingApiCalls);
    // the table list has participants.tsv only, so there is no phenotype section
    await expect(card.getByText('Phenotypes', { exact: true })).toHaveCount(0);
    await expect(card.getByRole('combobox', { name: /Group by/ })).toHaveCount(0);
    await card.scrollIntoViewIfNeeded();
    await card.screenshot({ path: shotFile('desktop-light-12-participants-empty'), animations: 'disabled' });
    expect(errors, errors.join('\n')).toEqual([]);
    await context.close();
});
