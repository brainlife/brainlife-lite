import { describe, expect, it } from 'vitest';
import type { IOrganizationMetrics, IOrganizationSummaryRow } from '@/domains/organization/organizationQueries';
import {
    attentionItems,
    stepShares,
    stepText,
    overviewTiles,
    rowPath,
    sessionShares,
    sessionsText,
    shares,
    sortRows,
} from './OrganizationOverview.helpers';

const metrics = (over: Partial<IOrganizationMetrics> = {}): IOrganizationMetrics => ({
    projects: 0,
    datasets: { count: 0, size: 0, subjects_summed: 0, datatypes: [] },
    app_runs: { native: 0, bids_app: 0, total: 0 },
    compute_hours: 0,
    compute_by_resource: [],
    jobs: { requested: 0, running: 0, finished: 0, failed: 0, stopped: 0 },
    last_activity: null,
    sessions: { total: 0, passed: 0, flagged: 0, accepted: 0, rejected: 0 },
    last_session: null,
    visit_types: { total: 0, older: 0 },
    projects_with_flags: 0,
    pipelines: [],
    ...over,
});
const row = (id: string, over: Partial<IOrganizationSummaryRow> = {}): IOrganizationSummaryRow => ({
    kind: 'project',
    id,
    name: id,
    admins: [],
    ...metrics(),
    ...over,
});

describe('shares', () => {
    it('drops empty parts and is empty when everything is zero', () => {
        expect(shares([{ label: 'a', value: 0, color: 'x' }])).toEqual([]);
        expect(
            shares([
                { label: 'a', value: 3, color: 'x' },
                { label: 'b', value: 0, color: 'y' },
                { label: 'c', value: 1, color: 'z' },
            ])
        ).toEqual([
            { label: 'a', share: 0.75, color: 'x' },
            { label: 'c', share: 0.25, color: 'z' },
        ]);
    });
    it('splits sessions by status', () => {
        expect(
            sessionShares({ total: 4, passed: 2, flagged: 1, accepted: 1, rejected: 0 }).map((s) => s.label)
        ).toEqual(['passed', 'accepted', 'flagged']);
    });
});

it('describes sessions in a few words', () => {
    expect(sessionsText({ total: 0, passed: 0, flagged: 0, accepted: 0, rejected: 0 })).toBe('no sessions yet');
    expect(sessionsText({ total: 1, passed: 1, flagged: 0, accepted: 0, rejected: 0 })).toBe('1 session');
    expect(sessionsText({ total: 12, passed: 9, flagged: 2, accepted: 0, rejected: 1 })).toBe(
        '12 sessions · 2 flagged · 1 rejected'
    );
});

describe('overviewTiles', () => {
    it('gives a center five tiles with labs, sessions, storage, compute and jobs', () => {
        const tiles = overviewTiles(
            metrics({
                projects: 15,
                sessions: { total: 40, passed: 30, flagged: 6, accepted: 3, rejected: 1 },
                datasets: {
                    count: 120,
                    size: 2_500_000_000,
                    subjects_summed: 1,
                    datatypes: [{ datatype: 'neuro/anat/t1w', count: 120, size: 10 }],
                },
                compute_hours: 1234.5,
                compute_by_resource: [
                    { name: 'Cluster', hours: 1000 },
                    { name: 'Cloud', hours: 234.5 },
                ],
                app_runs: { native: 10, bids_app: 2, total: 12 },
                jobs: { requested: 2, running: 3, finished: 50, failed: 4, stopped: 0 },
            }),
            'center',
            2
        );
        expect(tiles.map((t) => [t.label, t.value, t.detail])).toEqual([
            ['Labs and projects', '15', 'in 2 labs'],
            ['Scan sessions checked', '40', '33 passed · 6 flagged · 1 rejected'],
            ['Storage', '2.5 GB', '120 datasets · 1 subject'],
            ['Compute', '1,234.5 h', '12 App runs · 2 resources'],
            ['Jobs running', '3', '4 failed · 2 waiting · 50 done'],
        ]);
        expect(overviewTiles(metrics({ projects: 3 }), 'center', 1, 2)[0].detail).toBe('in 1 lab · 2 filed directly');
        expect(tiles[3].breakdown?.map((b) => b.label)).toEqual(['Cluster · 1,000 h', 'Cloud · 234.5 h']);
    });
    it('reads well for an empty lab', () => {
        const tiles = overviewTiles(metrics({ visit_types: { total: 1, older: 0 } }), 'lab', 0);
        expect(tiles[0]).toMatchObject({ label: 'Projects', detail: '1 visit types' });
        expect(tiles[1].detail).toBe('no sessions checked yet');
        expect(tiles.every((t) => !t.breakdown || t.breakdown.length === 0)).toBe(true);
    });
});

it('links a lab row to its page and a project row to the project', () => {
    expect(rowPath({ kind: 'lab', id: 'l1' })).toBe('/organizations/l1');
    expect(rowPath({ kind: 'project', id: 'p1' })).toBe('/projects/p1');
});

describe('attentionItems', () => {
    it('lists only rows that need a look, worst first, with every reason', () => {
        const items = attentionItems([
            row('Calm'),
            row('Older', { visit_types: { total: 2, older: 1 } }),
            row('Flagged', { sessions: { total: 3, passed: 1, flagged: 2, accepted: 0, rejected: 0 } }),
            row('One', {
                jobs: { requested: 0, running: 0, finished: 0, failed: 1, stopped: 0 },
                sessions: { total: 1, passed: 0, flagged: 1, accepted: 0, rejected: 0 },
            }),
            row('Broken', {
                kind: 'lab',
                jobs: { requested: 0, running: 0, finished: 0, failed: 3, stopped: 0 },
                visit_types: { total: 4, older: 2 },
            }),
        ]);
        expect(items.map((i) => [i.title, i.severity, i.detail, i.to])).toEqual([
            ['Broken', 'error', '3 failed jobs · 2 visit types on an older protocol version', '/organizations/Broken'],
            ['One', 'error', '1 failed job · 1 flagged session to review', '/projects/One'],
            ['Flagged', 'warning', '2 flagged sessions to review', '/projects/Flagged'],
            ['Older', 'info', '1 visit type on an older protocol version', '/projects/Older'],
        ]);
    });
    it('names failed standard pipeline tasks', () => {
        const step = { step: 's1', name: 'QC', app_name: 'mriqc', waiting: 0, running: 0, done: 4, failed: 2 };
        const items = attentionItems([
            row('P', {
                pipelines: [
                    { id: 'pl', name: 'QC', active: true, paused_projects: 0, steps: [step, { ...step, failed: 1 }] },
                ],
            }),
        ]);
        expect(items.map((i) => [i.severity, i.detail])).toEqual([['error', '3 failed standard pipeline tasks']]);
    });
    it('is empty when nothing needs a look', () => {
        expect(attentionItems([row('a'), row('b')])).toEqual([]);
    });
});

describe('sortRows', () => {
    const rows = [
        row('B', {
            datasets: { count: 1, size: 50, subjects_summed: 0, datatypes: [] },
            last_session: '2026-12-01T00:00:00Z',
        }),
        row('A', { datasets: { count: 1, size: 50, subjects_summed: 0, datatypes: [] } }),
        row('C', {
            datasets: { count: 1, size: 90, subjects_summed: 0, datatypes: [] },
            last_session: '2026-12-10T00:00:00Z',
        }),
    ];
    it('sorts names A to Z and numbers largest first, ties by name', () => {
        expect(sortRows(rows, 'name').map((r) => r.name)).toEqual(['A', 'B', 'C']);
        expect(sortRows(rows, 'storage').map((r) => r.name)).toEqual(['C', 'A', 'B']);
        expect(sortRows(rows, 'last').map((r) => r.name)).toEqual(['C', 'B', 'A']);
    });
    it('leaves the input alone', () => {
        sortRows(rows, 'name');
        expect(rows.map((r) => r.name)).toEqual(['B', 'A', 'C']);
    });
});

it('describes a pipeline step in a bar and a few words', () => {
    const step = { step: 's1', name: 'QC', app_name: 'mriqc', waiting: 1, running: 0, done: 120, failed: 2 };
    expect(stepText(step)).toBe('120 done · 1 waiting · 2 failed');
    expect(stepShares(step).map((s) => s.label)).toEqual(['done', 'waiting', 'failed']);
    expect(stepText({ ...step, waiting: 0, done: 0, failed: 0 })).toBe('nothing to process yet');
});
