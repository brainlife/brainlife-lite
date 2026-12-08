/* eslint-env node */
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

const GROUP_ID = 4242;
const DATATYPES = [
    ['599f305ad1f46fec1759f363', 'neuro/tractmeasures', 2e8, 80],
    ['5edd3b77c5972b8c47b3a2c3', 'neuro/parc-stats', 9e7, 80],
    ['5d34d9f744947d8aea0e0d2f', 'neuro/conmat', 3e8, 80],
    ['5e56dc330f7fa604cc3cc291', 'report/html', 5e7, 70],
    ['5c4f6a8ee470ad0045d1e4d8', 'neuro/dwi', 4.2e10, 60],
];
const APPS = [
    ['app-tractseg', 'TractSeg', 'brainlife/app-tractseg', 240],
    ['app-parcstats', 'Parcellation stats', 'brainlife/app-parc-stats', 160],
    ['app-conmat', 'Connectivity matrix (MRtrix3)', 'brainlife/app-networkneuro', 160],
    ['app-report', 'QC report', 'brainlife/app-report', 70],
].map(([_id, name, github, count]) => ({
    count,
    app: { _id, name, github, stats: { users: 12, success_rate: 91 } },
}));
const RESOURCES = [
    {
        _id: 'res-lab',
        name: 'Lab cluster',
        status: 'ok',
        active: true,
        gids: [GROUP_ID],
        stats: {
            total: { finished: 5400, failed: 310, running: 6 },
            recent_job_counts: [
                [0, 5],
                [1, 9],
                [2, 7],
                [3, 12],
                [4, 10],
            ],
        },
    },
    {
        _id: 'res-public',
        name: 'Public compute',
        status: 'ok',
        active: true,
        gids: [],
        stats: {
            total: { finished: 98000, failed: 4100, running: 40 },
            recent_job_counts: [
                [0, 40],
                [1, 52],
                [2, 38],
                [3, 61],
                [4, 55],
            ],
        },
    },
    {
        _id: 'res-gpu',
        name: 'GPU nodes',
        status: 'failed',
        active: true,
        lastok_date: new Date(Date.now() - 2 * 86_400_000).toISOString(),
        gids: [GROUP_ID],
        stats: {
            total: { finished: 800, failed: 90, running: 0 },
            recent_job_counts: [
                [0, 3],
                [1, 1],
                [2, 0],
            ],
        },
    },
];

// deterministic runs of the project's group over the last 12 months, busier lately, a few failures
function makeTasks() {
    let seed = 7;
    const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const now = Date.now();
    const tasks = [];
    for (let day = 360; day >= 0; day--) {
        const runs = Math.floor(random() * (day < 60 ? 6 : 3));
        for (let k = 0; k < runs; k++) {
            const app = APPS[Math.floor(random() * APPS.length)].app;
            const end = now - day * 86_400_000 - random() * 80_000_000;
            const start = end - (1 + random() * 5) * 3_600_000;
            const failed = random() < (day < 7 ? 0.3 : 0.08);
            tasks.push({
                _id: `task-${day}-${k}`,
                status: failed ? 'failed' : 'finished',
                service: app.github,
                resource_id: random() < 0.6 ? 'res-lab' : 'res-public',
                _group_id: GROUP_ID,
                start_date: new Date(start).toISOString(),
                ...(failed ? { fail_date: new Date(end).toISOString() } : { finish_date: new Date(end).toISOString() }),
            });
        }
    }
    tasks.push({
        _id: 'task-running',
        status: 'running',
        service: APPS[0].app.github,
        resource_id: 'res-lab',
        _group_id: GROUP_ID,
        start_date: new Date(now - 3_600_000).toISOString(),
    });
    return tasks;
}
const TASKS = makeTasks();

// a phenotype table (BDI) for the 80 subjects: a total score, a severity level and a few-integer visit count
function phenotypeRows() {
    let seed = 11;
    const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    return Array.from({ length: 80 }, (_, i) => {
        const subject = String(i + 1).padStart(2, '0');
        const total = Math.round((8 + random() * 30 + (i % 2 ? 0 : 6)) * 10) / 10;
        return {
            subject_key: subject,
            session: null,
            values: {
                participant_id: `sub-${subject}`,
                bdi_total: i % 17 === 0 ? 'n/a' : total,
                severity: total < 14 ? 'minimal' : total < 20 ? 'mild' : total < 29 ? 'moderate' : 'severe',
                visits: 1 + Math.floor(random() * 3),
            },
        };
    });
}
const PHENOTYPE_TABLE = {
    _id: '64b0c0ffee0000000000bd11',
    name: 'phenotype/bdi',
    kind: 'phenotype',
    path: 'phenotype/bdi.tsv',
    columns: {
        severity: {
            LongName: 'BDI severity',
            Levels: { minimal: 'Minimal', mild: 'Mild', moderate: 'Moderate', severe: 'Severe' },
        },
    },
    column_order: ['participant_id', 'bdi_total', 'severity', 'visits'],
    row_count: 80,
};

const projectRecord = {
    _id: PROJECT,
    name: 'Multi-site DWI study',
    desc: 'Synthetic project used for the dashboard browser check.',
    readme: '# About\nSynthetic data.',
    access: 'public',
    group_id: GROUP_ID,
    user_id: '2',
    // DASHBOARD_ADMIN=1 (live preview): the signed-in user is a project admin, e.g. to save the default tags
    admins: process.env.DASHBOARD_ADMIN ? ['1'] : [],
    members: ['1'],
    agreements: [{ _id: 'agreement-1', agreement: 'Do not try to identify participants.' }],
    guests: [],
    removed: false,
    create_date: '2026-01-10T10:00:00.000Z',
    stats: {
        datasets: {
            subject_count: 80,
            count: 600,
            size: DATATYPES.reduce((sum, [, , size]) => sum + size, 0),
            datatypes_detail: DATATYPES.map(([type, , size, subject_count]) => ({
                type,
                size,
                subject_count,
                count: subject_count,
            })),
        },
        apps: APPS,
        rules: {},
        resources: [
            { resource_id: 'res-lab', name: 'Lab cluster', total_walltime: 1520 * 3_600_000, count: 420 },
            { resource_id: 'res-public', name: 'Public compute', total_walltime: 610 * 3_600_000, count: 210 },
            { resource_id: 'res-gpu', name: 'GPU nodes', total_walltime: 95 * 3_600_000, count: 30 },
        ],
    },
    group_analysis: false,
};

// the project's saved tag selection (GET/PUT /dashboard/:p/settings), per browser context
let settings = { tags: { require: [], exclude: [] } };

export async function mockApi(context) {
    settings = { tags: { require: [], exclude: [] } };
    await context.route(/\/api\/warehouse\//, async (route) => {
        const url = new URL(route.request().url());
        const p = url.pathname.replace(/^.*\/api\/warehouse\//, '');
        const method = route.request().method();
        if (p === 'project') return json(route, { count: 1, projects: [projectRecord] });
        if (p === 'app') {
            const find = JSON.parse(url.searchParams.get('find') ?? '{}');
            const services = find.github?.$in;
            return json(route, {
                count: 0,
                apps: services ? APPS.map((a) => a.app).filter((a) => services.includes(a.github)) : [],
            });
        }
        if (p === 'datatype')
            return json(route, {
                count: DATATYPES.length,
                datatypes: DATATYPES.map(([_id, name]) => ({ _id, name, datatype_tags: [] })),
            });
        if (p === `table/${PROJECT}`)
            return json(route, [
                { _id: 'participants', name: 'participants', kind: 'participants', read_only: true },
                PHENOTYPE_TABLE,
            ]);
        if (p === `table/${PROJECT}/${PHENOTYPE_TABLE._id}`)
            return json(route, { table: PHENOTYPE_TABLE, rows: phenotypeRows() });
        if (p === `participant/${PROJECT}`)
            return route.fulfill({ contentType: 'application/json', body: read('participants.json') });
        const dash = p.match(new RegExp(`^dashboard/${PROJECT}/(.*)$`));
        if (!dash) return json(route, {}, 404);
        const rest = dash[1];
        if (rest === 'summary') return route.fulfill({ contentType: 'application/json', body: read('summary.json') });
        if (rest === 'settings') {
            if (method === 'PUT') settings = JSON.parse(route.request().postData() ?? '{}');
            return json(route, settings);
        }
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
                const body = route.request().postDataJSON();
                const byDataset = Array.isArray(body.datasets);
                const want = new Set(byDataset ? body.datasets : body.subjects);
                const rows = meta.subjects
                    .map((s, i) => [byDataset ? s.dataset_id : `${s.subject}|${s.session ?? ''}`, i])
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
                    return {
                        subject: s.subject,
                        session: s.session,
                        dataset_id: s.dataset_id,
                        value: Number.isNaN(v) ? null : v,
                    };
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
    await context.route(/\/api\/amaretti\//, (route) => {
        const url = new URL(route.request().url());
        const p = url.pathname.replace(/^.*\/api\/amaretti\//, '');
        if (p === 'resource') return json(route, { count: RESOURCES.length, resources: RESOURCES });
        // all-users runs per app: the Hub's "Apps you maintain" only; the project band uses the project's runs
        if (p === 'service/usage') {
            const now = new Date();
            return json(
                route,
                Array.from({ length: 12 }, (_, i) => {
                    const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11 + i, 1));
                    return { month: month.toISOString().slice(0, 7), runs: 40 + ((i * 37) % 60), users: 5 + (i % 4) };
                })
            );
        }
        // no weekly counts: the chart falls back to 12 months of runs
        if (p === 'task/monthly') return json(route, {}, 404);
        if (p === 'task') {
            const find = JSON.parse(url.searchParams.get('find') ?? '{}');
            if (!find._group_id) return json(route, { tasks: [] });
            const since = find.$or?.[0]?.finish_date?.$gte ?? '1970';
            const groups = find._group_id.$in ?? [];
            const tasks = TASKS.filter(
                (t) =>
                    groups.includes(t._group_id) && (t.status === 'running' || (t.finish_date ?? t.fail_date) >= since)
            );
            return json(route, { tasks });
        }
        return json(route, {}, 404);
    });
    await context.route(/\/api\/auth\/refresh/, (route) => json(route, { jwt: FAKE_JWT }));
    // anything else the app asks of other services (auth, amaretti, events) is not part of this check
    await context.route(/\/api\/(?!warehouse\/|amaretti\/|auth\/refresh|auth\/profile\/list)/, (route) =>
        json(route, {}, 404)
    );
}
