// Walks the project Overview dashboard against fixtures made by make-fixtures.mjs (part A's real merge).
// Rerun:  node e2e/dashboard/make-fixtures.mjs <warehouse-next-dashboard checkout>   (only to regenerate fixtures)
//         npx playwright test -c playwright.dashboard.config.mjs
// Screenshots land in docs/screenshots/dashboard/. No network: every API call is mocked here.
import { test, expect } from '@playwright/test';
import { mkdirSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const PROJECT = '5f1e0a1b2c3d4e5f60718293';
const FIX = path.join(import.meta.dirname, 'fixtures', PROJECT);
const SHOTS = path.join(import.meta.dirname, '..', '..', 'docs', 'screenshots', 'dashboard');
mkdirSync(SHOTS, { recursive: true });

const json = (route, body, status = 200) =>
    route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
const read = (rel) => readFileSync(path.join(FIX, rel));
const floats = (buf) => new Float32Array(Uint8Array.from(buf).buffer);
const CSP =
    "sandbox allow-scripts; default-src 'self' 'unsafe-inline' data: blob:; connect-src 'none'; form-action 'none'";

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
// unsigned token with a far-future expiry: the app only decodes it
const FAKE_JWT = `${b64({ alg: 'none', typ: 'JWT' })}.${b64({
    exp: 4102444800,
    sub: 1,
    gids: [],
    scopes: { brainlife: ['user'] },
    profile: { username: 'e2e', email: 'e2e@example.org', fullname: 'E2E User' },
})}.sig`;

const projectRecord = {
    _id: PROJECT,
    name: 'Multi-site DWI study',
    desc: 'Synthetic project used for the dashboard browser check.',
    readme: '# About\nSynthetic data.',
    access: 'public',
    admins: [],
    members: [],
    guests: [],
    removed: false,
    create_date: '2026-01-10T10:00:00.000Z',
    stats: { datasets: { subject_count: 80, count: 600, size: 123456789 }, apps: [], rules: {}, resources: [] },
    group_analysis: false,
};

async function mockApi(context) {
    await context.route(/\/api\/warehouse\//, async (route) => {
        const url = new URL(route.request().url());
        const p = url.pathname.replace(/^.*\/api\/warehouse\//, '');
        const method = route.request().method();
        if (p === 'project') return json(route, { count: 1, projects: [projectRecord] });
        if (p === `participant/${PROJECT}`)
            return route.fulfill({ contentType: 'application/json', body: read('participants.json') });
        const dash = p.match(new RegExp(`^dashboard/${PROJECT}/(.*)$`));
        if (!dash) return json(route, {}, 404);
        const rest = dash[1];
        if (rest === 'summary') return route.fulfill({ contentType: 'application/json', body: read('summary.json') });
        const file = rest.match(/^file\/(.*)$/);
        if (file) {
            const rel = decodeURIComponent(file[1]);
            if (!existsSync(path.join(FIX, rel))) return json(route, { message: 'not found' }, 404);
            return route.fulfill({ contentType: 'application/json', body: read(rel) });
        }
        const conmat = rest.match(/^conmat\/([^/]+)\/([^/]+)\/([^/]+)\/(median|edge)$/);
        if (conmat) {
            const [, combo, hash, matrix, kind] = conmat;
            const dir = `conmat/${decodeURIComponent(combo)}/${hash}`;
            const meta = JSON.parse(read(`${dir}/meta.json`));
            const n = meta.labels.length;
            if (kind === 'median' && method === 'GET')
                return route.fulfill({
                    contentType: 'application/octet-stream',
                    body: read(`${dir}/${meta.medianFiles[matrix]}`),
                });
            const data = floats(read(`${dir}/${meta.files[matrix]}`));
            if (kind === 'median') {
                const want = new Set(route.request().postDataJSON().subjects);
                const rows = meta.subjects
                    .map((s, i) => [`${s.subject}|${s.session ?? ''}`, i])
                    .filter(([k]) => want.has(k))
                    .map(([, i]) => i);
                const median = Array.from({ length: n * n }, (_, k) => {
                    const v = rows
                        .map((i) => data[i * n * n + k])
                        .filter((x) => !Number.isNaN(x))
                        .sort((a, b) => a - b);
                    if (!v.length) return null;
                    const m = v.length >> 1;
                    return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
                });
                return json(route, { n, median });
            }
            const i = Number(url.searchParams.get('i'));
            const j = Number(url.searchParams.get('j'));
            return json(route, {
                subjects: meta.subjects.map((s, idx) => {
                    const v = data[idx * n * n + i * n + j];
                    return { subject: s.subject, session: s.session, value: Number.isNaN(v) ? null : v };
                }),
            });
        }
        const ticket = rest.match(/^report\/([^/]+)\/ticket$/);
        if (ticket)
            return json(route, { ticket: 'tk', path: `/dashboard/${PROJECT}/report/${ticket[1]}/t/tk/index.html` });
        const rep = rest.match(/^report\/([^/]+)\/t\/tk\/(.*)$/);
        if (rep) {
            const name = rep[2] || 'index.html';
            if (name === 'fig.png')
                return route.fulfill({
                    contentType: 'image/png',
                    headers: { 'Content-Security-Policy': CSP },
                    body: read('report/fig.png'),
                });
            const html = read('report/index.html').toString().replace('{{id}}', rep[1]);
            return route.fulfill({ contentType: 'text/html', headers: { 'Content-Security-Policy': CSP }, body: html });
        }
        return json(route, {}, 404);
    });
    await context.route(/\/api\/auth\/profile\/list/, (route) =>
        json(route, {
            count: 1,
            profiles: [{ sub: '1', username: 'e2e', fullname: 'E2E User', email: 'e2e@example.org' }],
        })
    );
    await context.route(/\/api\/auth\/refresh/, (route) => json(route, { jwt: FAKE_JWT }));
    // anything else the app asks of other services (auth, amaretti, events) is not part of this check
    await context.route(/\/api\/(?!warehouse\/|auth\/refresh|auth\/profile\/list)/, (route) => json(route, {}, 404));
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
];

for (const setup of setups) {
    test(`dashboard ${setup.name}`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: setup.viewport, colorScheme: setup.colorScheme });
        await context.addInitScript((jwt) => {
            try {
                localStorage.setItem('jwt', jwt);
                // the app shell is not phone-ready: a phone user collapses the side navigation
                if (window.innerWidth < 600) localStorage.setItem('sidenav-expanded-state', 'false');
            } catch {
                // sandboxed report iframe has no storage
            }
        }, FAKE_JWT);
        await mockApi(context);
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        const shot = async (name, locator) => {
            await settle(page, 500);
            await (locator ?? page).screenshot({ path: path.join(SHOTS, `${setup.name}-${name}.png`) });
        };

        page.on('console', (m) => process.env.DBG && console.log('console', m.type(), m.text().slice(0, 200)));
        page.on('requestfailed', (r) => process.env.DBG && console.log('failed', r.url()));
        page.on('response', (r) => process.env.DBG && r.status() >= 400 && console.log(r.status(), r.url()));
        await page.goto(`/projects/${PROJECT}`);
        await expect(page.getByRole('heading', { name: 'Tract profiles', exact: true })).toBeVisible({
            timeout: 30000,
        });
        // scroll through so every lazy card mounts
        for (const t of ['Tract profiles', 'ROI statistics', 'Connectivity', 'Participants', 'Reports', 'Coverage'])
            await card(page, t).scrollIntoViewIfNeeded();
        await card(page, 'Tract profiles').scrollIntoViewIfNeeded();
        await settle(page, 1500);
        await page.evaluate(() => window.scrollTo(0, 0));
        await shot('00-overview-top', page);

        const run = async (suffix) => {
            const tract = card(page, 'Tract profiles');
            for (const [view, tag] of [
                ['Profile', 'profile'],
                ['All tracts', 'all-tracts'],
                ['Small multiples', 'small-multiples'],
            ]) {
                await tract.getByRole('button', { name: view, exact: true }).click();
                await shot(`10-tracts-${tag}${suffix}`, tract);
            }
            await tract.getByRole('button', { name: 'Profile', exact: true }).click();

            const roi = card(page, 'ROI statistics');
            for (const [view, tag] of [
                ['Distribution', 'distribution'],
                ['All ROIs', 'all-rois'],
            ]) {
                await roi.getByRole('button', { name: view, exact: true }).click();
                await shot(`20-roi-${tag}${suffix}`, roi);
            }
            await roi.getByRole('button', { name: 'Distribution', exact: true }).click();

            const conn = card(page, 'Connectivity');
            await conn.getByRole('button', { name: /Median matrix|Group difference/ }).click();
            await shot(`30-connectivity-median${suffix}`, conn);
            // a click on a matrix cell opens that edge across subjects
            const plot = conn.locator('.js-plotly-plot').first();
            const box = await plot.boundingBox();
            await page.mouse.click(box.x + box.width * 0.3, box.y + box.height * 0.45);
            await settle(page, 800);
            await shot(`31-connectivity-edge${suffix}`, conn);
            await conn.getByRole('button', { name: 'Node strength', exact: true }).click();
            await shot(`32-connectivity-strength${suffix}`, conn);
            await conn.getByRole('button', { name: /Median matrix|Group difference/ }).click();

            await shot(`40-participants${suffix}`, card(page, 'Participants'));
            await shot(`50-reports-strip${suffix}`, card(page, 'Reports'));
            await shot(`60-coverage${suffix}`, card(page, 'Coverage'));
        };

        await run('');

        // reports drawer, once per setup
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

        // numeric split
        await split(page, 'age');
        const tract = card(page, 'Tract profiles');
        await tract.getByRole('button', { name: 'Profile', exact: true }).click();
        await shot('11-tracts-profile-split-age', tract);

        expect(errors, errors.join('\n')).toEqual([]);
        await context.close();
    });
}
