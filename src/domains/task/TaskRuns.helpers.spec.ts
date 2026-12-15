import { describe, expect, it } from 'vitest';
import { IProject } from '@/domains/project/Project.model';
import {
    appRunsByMonth,
    bidsAppRuns,
    computeTileDetail,
    describeLatestRuns,
    latestRuns,
    monthlyRuns,
    monthlyRunsWithSaved,
    recentFailures,
    runsByKind,
    runsByResource,
    runsTileDetail,
    windowSummary,
    type WindowSummary,
} from './TaskRuns.helpers';
import type { TaskHistoryItem } from './taskQueries';

const project = (overrides: Partial<IProject> & { _id: string }): IProject =>
    ({ stats: { datasets: {}, apps: [] }, ...overrides }) as IProject;

const summary = (over: Partial<WindowSummary> = {}): WindowSummary => ({
    finished: 9,
    failed: 1,
    successRate: 90,
    computeHours: 12,
    previousRuns: 8,
    previousComputeHours: 0,
    dailyRuns: [],
    dailyHours: [],
    ...over,
});

describe('stat tile details', () => {
    it('runsTileDetail', () => {
        expect(runsTileDetail(summary(), 0)).toBe('90.0% succeeded · 1 failed · +25%');
        expect(runsTileDetail(summary({ previousRuns: 0 }), 0)).toBe('90.0% succeeded · 1 failed');
        expect(runsTileDetail(summary({ successRate: null }), 0)).toBe('no runs ended');
    });

    it('runsTileDetail splits brainlife App and BIDS App runs when there are BIDS App runs', () => {
        expect(runsTileDetail(summary(), 4)).toBe('6 brainlife Apps · 4 BIDS Apps · 90.0% succeeded · 1 failed · +25%');
    });

    it('computeTileDetail', () => {
        expect(computeTileDetail(summary())).toBe('no earlier runs to compare');
        expect(computeTileDetail(summary({ previousComputeHours: 16 }))).toBe('-25% vs previous 30 days');
    });
});

describe('task history helpers', () => {
    const now = new Date('2026-11-24T12:00:00Z');
    const task = (status: string, fields: Record<string, unknown>) =>
        ({
            _id: Math.random().toString(),
            status,
            service: 'brainlife/app-freesurfer',
            _group_id: 7,
            ...fields,
        }) as never;
    const tasks = [
        task('finished', { start_date: '2026-11-20T10:00:00Z', finish_date: '2026-11-20T12:00:00Z' }),
        task('failed', { start_date: '2026-11-23T10:00:00Z', fail_date: '2026-11-23T11:00:00Z' }),
        task('finished', { start_date: '2026-10-10T00:00:00Z', finish_date: '2026-10-10T03:00:00Z' }),
        task('running', { start_date: '2026-11-24T10:00:00Z' }),
        task('finished', { finish_date: '2025-01-01T00:00:00Z' }),
    ];

    it('monthlyRuns counts finished / failed by end month and running on the current month', () => {
        const months = monthlyRuns(tasks, now, 3);
        expect(months).toEqual([
            { month: '2026-09', finished: 0, failed: 0, running: 0 },
            { month: '2026-10', finished: 1, failed: 0, running: 0 },
            { month: '2026-11', finished: 1, failed: 1, running: 1 },
        ]);
    });

    it('monthlyRunsWithSaved adds the weekly counts to the runs that ended after they were computed', () => {
        const saved = [
            { group_id: 7, month: '2026-10', finished: 40, failed: 2 },
            { group_id: 8, month: '2026-11', finished: 5, failed: 0 },
            { group_id: 7, month: '2025-01', finished: 9, failed: 9 }, // outside the window
        ];
        // counted on Nov 21: the Nov 20 run is already in `saved`, the Nov 23 failure and the running task are not
        const months = monthlyRunsWithSaved(saved, '2026-11-21T02:00:00Z', tasks, now, 3);
        expect(months).toEqual([
            { month: '2026-09', finished: 0, failed: 0, running: 0 },
            { month: '2026-10', finished: 40, failed: 2, running: 0 },
            { month: '2026-11', finished: 5, failed: 1, running: 1 },
        ]);
    });

    it('windowSummary compares the last 30 days with the 30 before', () => {
        const summary = windowSummary(tasks, now, 30);
        expect(summary.finished).toBe(1);
        expect(summary.failed).toBe(1);
        expect(summary.successRate).toBe(50);
        expect(summary.computeHours).toBe(3);
        expect(summary.previousRuns).toBe(1);
        expect(summary.previousComputeHours).toBe(3);
        expect(summary.dailyRuns.reduce((a, b) => a + b, 0)).toBe(2);
    });

    it('latestRuns lists ended runs, most recent first, up to the limit', () => {
        expect(latestRuns(tasks, 2).map((run) => [run.status, run.ended])).toEqual([
            ['failed', '2026-11-23T11:00:00Z'],
            ['finished', '2026-11-20T12:00:00Z'],
        ]);
        expect(latestRuns(tasks)).toHaveLength(4); // the running task has not ended
    });

    it('recentFailures groups failed runs by app and project in the last week', () => {
        expect(recentFailures(tasks, now, 7)).toEqual([
            { service: 'brainlife/app-freesurfer', groupId: 7, count: 1, lastFailed: '2026-11-23T11:00:00Z' },
        ]);
    });
});

describe('describeLatestRuns', () => {
    it('names the app (or its repository), the project and the resource', () => {
        const run = {
            id: 't',
            service: 'org/tool',
            groupId: 7,
            resourceId: 'r1',
            status: 'finished' as const,
            ended: 'x',
        };
        const projects = [project({ _id: 'p', name: 'HCP', group_id: 7 } as never)];
        const [named] = describeLatestRuns(
            [run],
            projects,
            [{ github: 'org/tool', name: 'Tool' }],
            [{ _id: 'r1', name: 'Cluster' }]
        );
        expect(named).toMatchObject({ appName: 'Tool', resourceName: 'Cluster' });
        expect(named.project?.name).toBe('HCP');
        const [bare] = describeLatestRuns([{ ...run, groupId: undefined, resourceId: undefined }], projects, [], []);
        expect(bare).toMatchObject({ appName: 'tool', project: undefined, resourceName: '' });
    });
});

describe('appRunsByMonth', () => {
    const now = new Date('2026-11-30T12:00:00Z');
    it('counts runs per app and month over 12 months, with runs and success rate, most runs first', () => {
        const tasks = [
            { status: 'finished', service: 'org/a', finish_date: '2026-11-02T00:00:00Z' },
            { status: 'failed', service: 'org/a', fail_date: '2026-10-02T00:00:00Z' },
            { status: 'finished', service: 'org/b', finish_date: '2026-11-03T00:00:00Z' },
            { status: 'finished', service: 'org/b', finish_date: '2026-11-04T00:00:00Z' },
            { status: 'finished', service: 'org/b', finish_date: '2025-11-30T00:00:00Z' },
            { status: 'running', service: 'org/c' },
        ] as TaskHistoryItem[];
        const apps = appRunsByMonth(tasks, now);
        expect(
            apps.map(({ service, finished, failed, successRate }) => [service, finished, failed, successRate])
        ).toEqual([
            ['org/a', 1, 1, 50],
            ['org/b', 2, 0, 100],
        ]);
        expect(apps[0].months).toHaveLength(12);
        expect(apps[0].months.slice(-2)).toEqual([1, 1]);
        expect(apps[1].months.slice(-2)).toEqual([0, 2]);
    });
});

describe('runsByResource', () => {
    it('counts runs per resource per week and those running now', () => {
        const now = new Date('2026-11-30T00:00:00Z');
        const tasks = [
            { status: 'finished', resource_id: 'r1', finish_date: '2026-11-29T00:00:00Z' },
            { status: 'failed', resource_id: 'r1', fail_date: '2026-10-06T12:00:00Z' },
            { status: 'finished', resource_id: 'r1', finish_date: '2026-09-01T00:00:00Z' },
            { status: 'running', resource_id: 'r1' },
            { status: 'requested', resource_id: 'r2' },
        ] as TaskHistoryItem[];
        expect(runsByResource(tasks, now)).toEqual([
            { resourceId: 'r1', weekly: [1, 0, 0, 0, 0, 0, 0, 1], running: 1 },
            { resourceId: 'r2', weekly: [0, 0, 0, 0, 0, 0, 0, 0], running: 1 },
        ]);
    });
});

describe('bidsAppRuns', () => {
    const now = new Date('2026-12-08T12:00:00Z');
    const run = (service: string, service_branch: string | undefined, finish_date: string, status = 'finished') =>
        ({
            _id: `${service}${finish_date}`,
            status,
            service,
            service_branch,
            finish_date,
            fail_date: status === 'failed' ? finish_date : undefined,
        }) as never;
    const tasks = [
        run('brainlife/bids-mriqc', 'v26.1.1', '2026-12-01T00:00:00Z'),
        run('brainlife/bids-mriqc', 'v26.1.1', '2026-12-02T00:00:00Z', 'failed'),
        run('brainlife/app-fmriprep', 'bids-24.1.1', '2026-12-03T00:00:00Z'),
        run('brainlife/app-fmriprep', '20.2.1', '2026-12-03T00:00:00Z'),
        run('brainlife/app-dtiinit', undefined, '2026-12-04T00:00:00Z'),
        run('brainlife/bids-mriqc', 'v26.1.1', '2026-09-01T00:00:00Z'),
    ];

    it('counts runs of BIDS App branches that ended in the window, finished or failed', () => {
        expect(bidsAppRuns(tasks, now, ['brainlife/bids-mriqc#v26.1.1', 'brainlife/app-fmriprep#bids-24.1.1'])).toBe(3);
    });

    it('matches a task without a branch to master', () => {
        expect(bidsAppRuns(tasks, now, ['brainlife/app-dtiinit#master'])).toBe(1);
    });

    it('is 0 while no App is a BIDS App', () => {
        expect(bidsAppRuns(tasks, now, [])).toBe(0);
    });
});

describe('runsByKind', () => {
    it('splits the total into brainlife App and BIDS App runs', () => {
        expect(runsByKind(1240, 6)).toBe('1,234 brainlife Apps · 6 BIDS Apps · ');
    });

    it('is empty while there are no BIDS App runs', () => {
        expect(runsByKind(124, 0)).toBe('');
    });
});
