import type { BrowserContext, Route } from '@playwright/test';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const PROJECT = '5f1e0a1b2c3d4e5f60718293';
const FIX = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures', PROJECT);

const json = (route: Route, body: unknown, status = 200) =>
    route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
const read = (rel: string) => readFileSync(path.join(FIX, rel));

// The `find` queries the dashboard sends, as far as this mock reads them
type AppFind = { github?: { $in?: string[] } };
type TaskFind = {
    _group_id?: number | { $in?: number[] };
    $or?: { finish_date?: { $gte?: string } }[];
};

const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
export const FAKE_JWT = `${b64({ alg: 'none', typ: 'JWT' })}.${b64({
    exp: 4102444800,
    sub: 1,
    gids: [],
    scopes: { brainlife: ['user'] },
    profile: { username: 'e2e', email: 'e2e@example.org', fullname: 'E2E User' },
})}.sig`;

const GROUP_ID = 4242;
const DATATYPES: [string, string, number, number][] = [
    ['599f305ad1f46fec1759f363', 'neuro/tractmeasures', 2e8, 80],
    ['5edd3b77c5972b8c47b3a2c3', 'neuro/parc-stats', 9e7, 80],
    ['5d34d9f744947d8aea0e0d2f', 'neuro/conmat', 3e8, 80],
    ['5e56dc330f7fa604cc3cc291', 'report/html', 5e7, 70],
    ['5c4f6a8ee470ad0045d1e4d8', 'neuro/dwi', 4.2e10, 60],
];
const APPS = (
    [
        ['app-tractseg', 'TractSeg', 'brainlife/app-tractseg', 240],
        ['app-parcstats', 'Parcellation stats', 'brainlife/app-parc-stats', 160],
        ['app-conmat', 'Connectivity matrix (MRtrix3)', 'brainlife/app-networkneuro', 160],
        ['app-report', 'QC report', 'brainlife/app-report', 70],
    ] as [string, string, string, number][]
).map(([_id, name, github, count]) => ({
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

interface MockTask {
    _id: string;
    status: string;
    service: string;
    resource_id: string;
    _group_id: number;
    start_date: string;
    finish_date?: string;
    fail_date?: string;
}

function makeTasks() {
    let seed = 7;
    const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const now = Date.now();
    const tasks: MockTask[] = [];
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

const projectRecord = {
    _id: PROJECT,
    name: 'Multi-site DWI study',
    desc: 'Synthetic project used for the dashboard browser check.',
    readme: '# About\nSynthetic data.',
    access: 'public',
    group_id: GROUP_ID,
    user_id: '2',
    admins: process.env.DASHBOARD_ADMIN === '1' ? ['1'] : [],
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

// project tables (GET /table/:projectId): participants.tsv first, as the warehouse lists it, then one phenotype table
// with two sessions per subject
const PHENOTYPE_TABLE = {
    _id: '6a1b2c3d4e5f60718293a4b5',
    name: 'phenotype/cognition',
    kind: 'phenotype',
    path: 'phenotype/cognition.tsv',
    columns: { moca: { LongName: 'MoCA total' }, memory_complaint: { Levels: { yes: 'Yes', no: 'No' } } },
    column_order: ['participant_id', 'session_id', 'moca', 'memory_complaint'],
};
const TABLES = [{ _id: 'participants', name: 'participants', kind: 'participants', read_only: true }, PHENOTYPE_TABLE];

function phenotypeRows() {
    const participants = JSON.parse(read('participants.json').toString()) as {
        subjects: { participant_id: string; group: string }[];
    };
    return participants.subjects.flatMap(({ participant_id, group }, index) =>
        ['1', '2'].map((session) => {
            const moca = 28 - (group === 'patient' ? 4 : 0) - (index % 5) - (session === '2' ? 1 : 0);
            return {
                subject_key: participant_id.replace(/^sub-/, ''),
                session: `ses-${session}`,
                values: {
                    participant_id,
                    session_id: `ses-${session}`,
                    moca: index % 17 === 3 ? 'n/a' : moca,
                    memory_complaint: moca < 24 ? 'yes' : 'no',
                },
            };
        })
    );
}

const DEV_SERVER_HOSTS = ['localhost', '127.0.0.1'];

export interface MockApiOptions {
    /** serve an empty participants.tsv and no tables, as for a project that has none */
    noParticipants?: boolean;
}

export async function mockApi(context: BrowserContext, options: MockApiOptions = {}) {
    // Registered first so every route below takes precedence: anything not mocked and not from the dev server is
    // refused, so the check never reaches the network.
    await context.route(
        (url) => !DEV_SERVER_HOSTS.includes(url.hostname),
        (route) => route.abort('blockedbyclient')
    );
    await context.route(/\/api\/warehouse\//, async (route) => {
        const url = new URL(route.request().url());
        const warehousePath = url.pathname.replace(/^.*\/api\/warehouse\//, '');
        if (warehousePath === 'project') return json(route, { count: 1, projects: [projectRecord] });
        if (warehousePath === `participant/${PROJECT}`)
            return options.noParticipants
                ? json(route, { project: PROJECT, columns: {}, subjects: [] })
                : route.fulfill({ contentType: 'application/json', body: read('participants.json') });
        if (warehousePath === `table/${PROJECT}`) return json(route, options.noParticipants ? [TABLES[0]] : TABLES);
        if (warehousePath === `table/${PROJECT}/${PHENOTYPE_TABLE._id}`)
            return json(route, { table: PHENOTYPE_TABLE, rows: phenotypeRows() });
        if (warehousePath === 'rule') return json(route, { count: 0, rules: [] });
        if (warehousePath === 'app') {
            const find = JSON.parse(url.searchParams.get('find') ?? '{}') as AppFind;
            const services = find.github?.$in;
            return json(route, {
                count: 0,
                apps: services ? APPS.map((a) => a.app).filter((a) => services.includes(a.github)) : [],
            });
        }
        if (warehousePath === 'datatype')
            return json(route, {
                count: DATATYPES.length,
                datatypes: DATATYPES.map(([_id, name]) => ({ _id, name, datatype_tags: [] })),
            });
        const dash = warehousePath.match(new RegExp(`^dashboard/${PROJECT}/(.*)$`));
        if (!dash) return json(route, {}, 404);
        const rest = dash[1];
        if (rest === 'summary') return route.fulfill({ contentType: 'application/json', body: read('summary.json') });
        return json(route, {}, 404);
    });
    await context.route(/\/api\/auth\/profile\/list/, (route) =>
        json(route, {
            count: 1,
            profiles: [{ sub: '1', username: 'e2e', fullname: 'E2E User', email: 'e2e@example.org' }],
        })
    );
    // amaretti needs a signed-in user, as the real API does
    await context.route(/\/api\/amaretti\//, (route) => {
        if (!route.request().headers().authorization) return json(route, { message: 'unauthorized' }, 401);
        const url = new URL(route.request().url());
        const amarettiPath = url.pathname.replace(/^.*\/api\/amaretti\//, '');
        if (amarettiPath === 'resource') return json(route, { count: RESOURCES.length, resources: RESOURCES });
        if (amarettiPath === 'task/monthly') return json(route, {}, 404);
        if (amarettiPath === 'task') {
            const find = JSON.parse(url.searchParams.get('find') ?? '{}') as TaskFind;
            if (!find._group_id) return json(route, { tasks: [] });
            const since = find.$or?.[0]?.finish_date?.$gte ?? '1970';
            const groups = typeof find._group_id === 'number' ? [find._group_id] : find._group_id.$in ?? [];
            const tasks = TASKS.filter(
                (t) =>
                    groups.includes(t._group_id) &&
                    (t.status === 'running' || (t.finish_date ?? t.fail_date ?? '') >= since)
            );
            return json(route, { tasks });
        }
        return json(route, {}, 404);
    });
    await context.route(/\/api\/auth\/refresh/, (route) => json(route, { jwt: FAKE_JWT }));
    await context.route(/\/api\/(?!warehouse\/|amaretti\/|auth\/refresh|auth\/profile\/list)/, (route) =>
        json(route, {}, 404)
    );
}
