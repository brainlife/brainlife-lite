// Mocked API for the dashboard browser check and the live preview (no backend, no network).
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';

export const PROJECT = '5f1e0a1b2c3d4e5f60718293';
const FIX = path.join(import.meta.dirname, 'fixtures', PROJECT);

const json = (route, body, status = 200) =>
    route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
const read = (rel) => readFileSync(path.join(FIX, rel));
const floats = (buf) => new Float32Array(Uint8Array.from(buf).buffer);
const CSP =
    "sandbox allow-scripts; default-src 'self' 'unsafe-inline' data: blob:; connect-src 'none'; form-action 'none'";

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
// unsigned token with a far-future expiry: the app only decodes it
export const FAKE_JWT = `${b64({ alg: 'none', typ: 'JWT' })}.${b64({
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

export async function mockApi(context) {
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
