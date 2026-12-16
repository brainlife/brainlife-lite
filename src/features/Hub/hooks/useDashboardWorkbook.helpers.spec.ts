import { IApp } from '@/domains/app/App.model';
import { IProject } from '@/domains/project/Project.model';
import { IResource } from '@/domains/resource/Resource.model';
import { describe, expect, it } from 'vitest';
import { WindowSummary } from '@/domains/task/TaskRuns.helpers';
import { DashboardWorkbookData, buildDashboardSheets } from './useDashboardWorkbook.helpers';

const last30: WindowSummary = {
    finished: 8,
    failed: 2,
    successRate: 80,
    computeHours: 12.34,
    previousRuns: 5,
    previousComputeHours: 6.66,
    dailyRuns: [],
    dailyHours: [],
};

const empty: DashboardWorkbookData = {
    totals: { projects: 0, size: 0, datasets: 0, subjects: 0, computeHours: 0 },
    last30: { ...last30, finished: 0, failed: 0, computeHours: 0, previousRuns: 0, previousComputeHours: 0 },
    publications: 0,
    months: [],
    attention: [],
    datatypes: [],
    datatypeName: (id) => id,
    compute: [],
    resourcesById: new Map(),
    apps: [],
    appUsageMonths: [],
    projects: [],
    latestRuns: [],
    managedResources: [],
};

describe('buildDashboardSheets', () => {
    it('has one sheet per panel in the page order, with headers even when there is no data', () => {
        const sheets = buildDashboardSheets(empty);
        expect(sheets.map((sheet) => sheet.name)).toEqual([
            'Summary',
            'Runs per month',
            'Needs attention',
            'Projects',
            'Latest runs',
            'Data by datatype',
            'Compute by resource',
            'Apps you maintain',
            'Resources you manage',
        ]);
        expect(sheets.slice(1).every((sheet) => sheet.rows.length === 0)).toBe(true);
        expect(sheets.find((sheet) => sheet.name === 'Compute by resource')?.header).toEqual([
            'resource',
            'resource_id',
            'hours_all_time',
            'runs',
            'status',
            'last_ok',
        ]);
    });

    it('fills each sheet from the panel data', () => {
        const sheets = buildDashboardSheets({
            ...empty,
            totals: { projects: 2, size: 300, datasets: 4, subjects: 3, computeHours: 1.26 },
            last30,
            publications: 1,
            months: [{ month: '2026-11', finished: 8, failed: 2, running: 1 }],
            attention: [
                {
                    key: 'k',
                    severity: 'error',
                    title: 'X failed 2 times',
                    detail: 'HCP · 1 h ago',
                    action: 'Open',
                    to: '/p',
                },
            ],
            datatypes: [{ datatypeId: 'dt1', size: 300, count: 4, subjects: 3, projects: 2 }],
            datatypeName: (id) => (id === 'dt1' ? 'neuro/anat/t1w' : id),
            compute: [
                { resourceId: 'r1', name: 'Cluster', hours: 10.04, runs: 3 },
                { resourceId: 'r2', name: 'Gone', hours: 1, runs: 1 },
            ],
            resourcesById: new Map([['r1', { status: 'ok', lastok_date: '2026-11-29' }]]),
            apps: [
                { name: 'A', github: 'org/a', stats: { users: 4, success_rate: 90 } },
                { name: 'B', github: 'org/b', stats: {} },
            ] as IApp[],
            appUsageMonths: [[{ runs: 2 }, { runs: 3 }]],
            projects: [
                {
                    _id: 'p1',
                    name: 'HCP',
                    access: 'private',
                    update_date: '2026-11-20',
                    stats: { datasets: { size: 300, count: 4, subject_count: 3 }, instances: { finished: 8 } },
                } as unknown as IProject,
            ],
            latestRuns: [
                {
                    id: 't1',
                    service: 'org/a',
                    groupId: 1,
                    resourceId: 'r1',
                    status: 'failed',
                    ended: '2026-11-29T10:00:00Z',
                    appName: 'A',
                    project: { name: 'HCP' } as IProject,
                    resourceName: 'Cluster',
                },
            ],
            managedResources: [
                {
                    resource: {
                        _id: 'r1',
                        name: 'Cluster',
                        status: 'ok',
                        stats: { total: { finished: 9, failed: 1, running: 2 } },
                    } as IResource,
                    role: 'admin',
                },
            ],
        });
        const rows = Object.fromEntries(sheets.map((sheet) => [sheet.name, sheet.rows]));
        expect(rows.Summary).toContainEqual(['runs_last_30_days', 10]);
        expect(rows.Summary).toContainEqual(['compute_hours_last_30_days', 12.3]);
        expect(rows.Summary).toContainEqual(['compute_hours_all_time', 1.3]);
        expect(rows.Summary).toContainEqual(['publications', 1]);
        expect(rows['Runs per month']).toEqual([['2026-11', 8, 2, 1]]);
        expect(rows['Needs attention']).toEqual([['error', 'X failed 2 times', 'HCP · 1 h ago', '/p']]);
        expect(rows['Data by datatype']).toEqual([['neuro/anat/t1w', 'dt1', 300, 4, 3, 2]]);
        expect(rows['Compute by resource']).toEqual([
            ['Cluster', 'r1', 10, 3, 'ok', '2026-11-29'],
            ['Gone', 'r2', 1, 1, '', ''],
        ]);
        // runs are summed where usage was loaded; apps past those have none
        expect(rows['Apps you maintain']).toEqual([
            ['A', 'org/a', 4, 90, 5],
            ['B', 'org/b', undefined, undefined, ''],
        ]);
        expect(rows['Latest runs']).toEqual([['failed', 'A', 'org/a', 'HCP', 'Cluster', '2026-11-29T10:00:00Z']]);
        expect(rows['Resources you manage']).toEqual([['Cluster', 'r1', 'admin', 'ok', undefined, 9, 1, 2]]);
        expect(rows.Projects).toEqual([['HCP', 'p1', 'private', 300, 4, 3, 8, undefined, undefined, '2026-11-20']]);
    });
});
