import { legacyBrainlifeStringToColor } from '@/domains/datatype/Datatype.helpers';
import { IProject } from '@/domains/project/Project.model';
import { IResource } from '@/domains/resource/Resource.model';
import type { TaskHistoryItem } from '@/domains/task/taskQueries';
import { describe, expect, it } from 'vitest';
import {
    attentionItems,
    bidsAppRuns,
    datatypeShares,
    describeLatestRuns,
    downResources,
    flattenUserProjects,
    latestRuns,
    memberOrGuestProjects,
    monthlyRuns,
    monthlyRunsWithSaved,
    ownedResources,
    projectResources,
    appRunsByMonth,
    runsByResource,
    projectsWithUnacceptedAgreements,
    recentFailures,
    runsByKind,
    skaiSuggestions,
    summarizeComputeByResource,
    summarizeDatatypes,
    summarizeProjects,
    timeAgo,
    windowSummary,
} from './Hub.helpers';

const project = (overrides: Partial<IProject> & { _id: string }): IProject =>
    ({ stats: { datasets: {}, apps: [] }, ...overrides }) as IProject;

const hcp = project({
    _id: 'hcp',
    update_date: '2026-11-20',
    stats: {
        apps: [],
        datasets: {
            size: 100,
            count: 10,
            subject_count: 5,
            datatypes_detail: [
                { _id: '1', type: 'dwi', size: 60, count: 4, subject_count: 5 },
                {
                    _id: '2',
                    type: { _id: 't1w', name: 'neuro/anat/t1w', desc: '' },
                    size: 40,
                    count: 6,
                    subject_count: 5,
                },
            ],
        },
        resources: [
            { resource_id: 'quartz', name: 'quartz', total_walltime: 7_200_000, count: 3 },
            { resource_id: 'aws', name: 'AWS', total_walltime: 3_600_000, count: 1 },
        ],
    },
});
const ping = project({
    _id: 'ping',
    update_date: '2026-11-22',
    stats: {
        apps: [],
        datasets: {
            size: 50,
            count: 2,
            subject_count: 2,
            datatypes_detail: [{ _id: '3', type: 'dwi', size: 50, count: 2, subject_count: 2 }],
        },
        resources: [{ resource_id: 'quartz', name: 'quartz', total_walltime: 3_600_000, count: 2 }],
    },
});

describe('flattenUserProjects', () => {
    it('lists each project once, newest first', () => {
        expect(
            flattenUserProjects({ iOwn: [hcp], adminOf: [ping, hcp], memberOf: [], guestOf: [] }).map((p) => p._id)
        ).toEqual(['ping', 'hcp']);
        expect(flattenUserProjects(undefined)).toEqual([]);
    });
});

describe('summarizeProjects', () => {
    it('sums sizes, datasets, subjects and walltime hours', () => {
        expect(summarizeProjects([hcp, ping])).toEqual({
            projects: 2,
            size: 150,
            datasets: 12,
            subjects: 7,
            computeHours: 4,
        });
    });
});

describe('summarizeDatatypes', () => {
    it('merges datatypes across projects, largest first, whether type is an id or an object', () => {
        expect(summarizeDatatypes([hcp, ping])).toEqual([
            { datatypeId: 'dwi', size: 110, count: 6, subjects: 7, projects: 2 },
            { datatypeId: 't1w', size: 40, count: 6, subjects: 5, projects: 1 },
        ]);
    });
});

describe('summarizeComputeByResource', () => {
    it('sums hours and runs per resource, most used first', () => {
        expect(summarizeComputeByResource([hcp, ping])).toEqual([
            { resourceId: 'quartz', name: 'quartz', hours: 3, runs: 5 },
            { resourceId: 'aws', name: 'AWS', hours: 1, runs: 1 },
        ]);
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

describe('attention helpers', () => {
    it('projectsWithUnacceptedAgreements keeps projects with any agreement the user has not accepted', () => {
        const withAgreements = project({ _id: 'a', agreements: [{ _id: 'x' }, { _id: 'y' }] });
        const accepted = project({ _id: 'b', agreements: [{ _id: 'x' }] });
        const none = project({ _id: 'c' });
        expect(
            projectsWithUnacceptedAgreements([withAgreements, accepted, none], { x: true }).map((p) => p._id)
        ).toEqual(['a']);
    });

    it('downResources keeps used, active resources that are not ok', () => {
        const resources = [
            { _id: 'quartz', status: 'ok', active: true },
            { _id: 'osg', status: 'failed', active: true },
            { _id: 'old', status: 'failed', active: false },
            { _id: 'other', status: 'failed', active: true },
        ];
        expect(downResources(resources, new Set(['quartz', 'osg', 'old'])).map((r) => r._id)).toEqual(['osg']);
    });
});

describe('timeAgo', () => {
    const now = new Date('2026-11-24T12:00:00Z').valueOf();
    it('says just now, hours, then days', () => {
        expect(timeAgo('2026-11-24T11:45:00Z', now)).toBe('just now');
        expect(timeAgo('2026-11-24T07:00:00Z', now)).toBe('5 h ago');
        expect(timeAgo('2026-11-23T12:00:00Z', now)).toBe('1 day ago');
        expect(timeAgo('2026-11-21T12:00:00Z', now)).toBe('3 days ago');
    });
});

describe('ownedResources', () => {
    const resource = (_id: string, fields: Partial<IResource>) =>
        ({ _id, name: _id, avatar: '', ...fields }) as IResource;
    it('keeps resources the user owns or administers, busiest first', () => {
        const resources = [
            resource('mine-quiet', { user_id: '1', stats: { total: { finished: 2, failed: 1 } } }),
            resource('admin-busy', { user_id: '2', admins: ['1'], stats: { total: { finished: 90, failed: 10 } } }),
            resource('shared', { user_id: '2', gids: [1] }),
        ];
        expect(ownedResources(resources, '1').map((r) => r._id)).toEqual(['admin-busy', 'mine-quiet']);
        expect(ownedResources(resources, undefined)).toEqual([]);
    });
});

describe('attentionItems', () => {
    const now = new Date('2026-11-30T12:00:00Z');
    const withAgreement = project({ _id: 'shared', name: 'Shared', agreements: [{ _id: 'agr1' }] } as never);
    const used = project({
        _id: 'used',
        name: 'Used',
        group_id: 7,
        stats: {
            datasets: {},
            apps: [],
            resources: [{ resource_id: 'r1', name: 'Cluster', total_walltime: 1, count: 1 }],
        },
    } as never);

    it('lists failed runs, then agreements to accept, then resources that are down', () => {
        const items = attentionItems({
            projects: [used],
            memberProjects: [withAgreement],
            failures: [{ service: 'org/app', groupId: 7, count: 2, lastFailed: '2026-11-30T09:00:00Z' }],
            apps: [{ github: 'org/app', name: 'My App' }],
            userAgreements: {},
            resources: [{ _id: 'r1', name: 'Cluster', status: 'failed', lastok_date: '2026-11-28T12:00:00Z' }],
            now,
        });
        expect(items.map((item) => [item.severity, item.title, item.detail, item.to])).toEqual([
            ['error', 'My App failed 2 times', 'Used · 3 h ago', '/projects/used/processing/processes'],
            ['warning', 'Data agreement not accepted', 'Shared · required to access its data', '/projects/shared'],
            ['error', 'Resource Cluster is failed', 'Last OK 2 days ago', '/resources/r1'],
        ]);
    });

    it('leaves the project name out on a project dashboard', () => {
        const items = attentionItems({
            projects: [used],
            memberProjects: [used],
            failures: [{ service: 'org/app', groupId: 7, count: 1, lastFailed: '2026-11-30T09:00:00Z' }],
            apps: [{ github: 'org/app', name: 'My App' }],
            userAgreements: {},
            resources: [{ _id: 'r1', name: 'Cluster', status: 'failed' }],
            now,
            projectScoped: true,
        });
        expect(items.map((item) => item.detail)).toEqual(['3 h ago', 'Used by this project']);
    });

    it('names an unknown app by its repository and is empty when nothing needs attention', () => {
        const [failure] = attentionItems({
            projects: [],
            memberProjects: [],
            failures: [{ service: 'org/unknown', groupId: undefined, count: 1, lastFailed: '2026-11-30T11:50:00Z' }],
            apps: [],
            userAgreements: {},
            resources: [],
            now,
        });
        expect(failure).toMatchObject({
            title: 'unknown failed 1 time',
            detail: 'Project · just now',
            to: '/projects?scope=mine',
        });
        expect(
            attentionItems({
                projects: [],
                memberProjects: [],
                failures: [],
                apps: [],
                userAgreements: {},
                resources: [],
                now,
            })
        ).toEqual([]);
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

describe('datatypeShares', () => {
    const datatype = (datatypeId: string, size: number) => ({ datatypeId, size, count: 1, subjects: 1, projects: 1 });
    const names = new Map([['dwi', 'neuro/dwi']]);
    const nameOf = (datatypeId: string) => names.get(datatypeId);

    it('returns nothing when there is no data', () => {
        expect(datatypeShares([], nameOf)).toEqual([]);
        expect(datatypeShares([datatype('dwi', 0)], nameOf)).toEqual([]);
    });

    it('names datatypes, falling back to the id, without a remainder when six or fewer', () => {
        expect(datatypeShares([datatype('dwi', 75), datatype('t1w', 25)], nameOf)).toEqual([
            { label: 'neuro/dwi', share: 0.75, color: legacyBrainlifeStringToColor('neuro/dwi') },
            { label: 't1w', share: 0.25, color: legacyBrainlifeStringToColor('t1w') },
        ]);
        const six = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => datatype(id, 10));
        expect(datatypeShares(six, nameOf).map((part) => part.label)).toEqual(['a', 'b', 'c', 'd', 'e', 'f']);
    });

    it('keeps the largest six and joins the rest as other datatypes', () => {
        const eight = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((id) => datatype(id, 10));
        const shares = datatypeShares(eight, nameOf);
        expect(shares.map((part) => part.label)).toEqual(['a', 'b', 'c', 'd', 'e', 'f', 'other datatypes']);
        expect(shares[0].share).toBe(10 / 80);
        expect(shares[6]).toEqual({ label: 'other datatypes', share: 20 / 80, color: 'text.disabled' });
    });

    it('leaves out an empty remainder', () => {
        const parts = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => datatype(id, 10)).concat(datatype('g', 0));
        expect(datatypeShares(parts, nameOf).map((part) => part.label)).not.toContain('other datatypes');
    });
});

describe('skaiSuggestions', () => {
    it('asks about the latest failed app first, or about failures in general', () => {
        expect(skaiSuggestions('Align T1 to ACPC')[0]).toBe('Why did Align T1 to ACPC fail this week?');
        expect(skaiSuggestions(undefined)[0]).toBe('Did any of my runs fail this week?');
        expect(skaiSuggestions(undefined)).toHaveLength(3);
    });
});

describe('project scope helpers', () => {
    const scoped = project({
        _id: 'p',
        user_id: 'owner',
        admins: ['admin'],
        members: ['member'],
        guests: ['guest'],
        group_id: 42,
    } as Partial<IProject> & { _id: string });

    it('memberOrGuestProjects keeps the project only for a member or guest', () => {
        expect(memberOrGuestProjects([scoped], 'member')).toEqual([scoped]);
        expect(memberOrGuestProjects([scoped], 'guest')).toEqual([scoped]);
        expect(memberOrGuestProjects([scoped], 'owner')).toEqual([]);
        expect(memberOrGuestProjects([scoped], 'admin')).toEqual([]);
        expect(memberOrGuestProjects([scoped], undefined)).toEqual([]);
    });

    it("projectResources lists resources enabled for the group or run on by the project, the project's busiest first", () => {
        const withRuns = {
            ...scoped,
            stats: {
                ...scoped.stats,
                resources: [{ resource_id: 'public', name: 'Public', total_walltime: 1, count: 3 }],
            },
        } as IProject;
        const resources = [
            { _id: 'enabled', name: 'Enabled', gids: [42], stats: { total: { finished: 99 } } },
            { _id: 'public', name: 'Public', gids: [], stats: { total: { finished: 1 } } },
            { _id: 'other', name: 'Other', gids: [7] },
        ] as IResource[];
        expect(projectResources(resources, withRuns).map((r) => r._id)).toEqual(['public', 'enabled']);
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
