import type { WindowSummary } from '@/domains/task/TaskRuns.helpers';
import type { IDashboardSummary } from '@/domains/dashboard/dashboardQueries';
import type { IProject } from '@/domains/project/Project.model';
import { describe, expect, it } from 'vitest';
import { canSeeProjectRuns, computeTile, dataTile, derivativesTile, runsTile } from './ProjectStatTiles.helpers';

const last30: WindowSummary = {
    finished: 3,
    failed: 1,
    successRate: 75,
    computeHours: 5.4,
    previousRuns: 0,
    previousComputeHours: 0,
    dailyRuns: [1, 3],
    dailyHours: [2, 3],
};
const noRuns: WindowSummary = { ...last30, finished: 0, failed: 0, successRate: null };

const summary = {
    updated: new Date().toISOString(),
    hasSessions: true,
    sessions: ['ses-1', 'ses-2'],
    datatypes: [{}, {}, {}],
} as unknown as IDashboardSummary;

describe('canSeeProjectRuns', () => {
    const project = { admins: ['1'], members: ['2'], guests: ['3'] } as unknown as IProject;

    it('is true for admins and members, whose runs amaretti returns', () => {
        expect(canSeeProjectRuns(project, '1')).toBe(true);
        expect(canSeeProjectRuns(project, '2')).toBe(true);
    });

    it('is false for guests, other signed-in users and signed-out visitors', () => {
        expect(canSeeProjectRuns(project, '3')).toBe(false);
        expect(canSeeProjectRuns(project, '9')).toBe(false);
        expect(canSeeProjectRuns(project, undefined)).toBe(false);
    });
});

describe('dataTile', () => {
    it('shows the size, datasets and subjects, with zeros when the stats are missing', () => {
        expect(dataTile({ size: 2048, count: 1200, subject_count: 7 })).toEqual({
            value: '2.05 kB',
            detail: '1,200 datasets · 7 subjects',
        });
        expect(dataTile(undefined)).toEqual({ value: '0 B', detail: '0 datasets · 0 subjects' });
    });
});

describe('runsTile', () => {
    it('shows the run count and trend', () => {
        expect(runsTile(last30, 0, { runsVisible: true, runsError: false })).toEqual({
            value: '4',
            detail: '75.0% succeeded · 1 failed',
            trend: [1, 3],
        });
    });

    it('splits brainlife App and BIDS App runs like the Hub', () => {
        expect(runsTile(last30, 1, { runsVisible: true, runsError: false }).detail).toBe(
            '3 brainlife Apps · 1 BIDS Apps · 75.0% succeeded · 1 failed'
        );
    });

    it('says when the project had no runs', () => {
        expect(runsTile(noRuns, 0, { runsVisible: true, runsError: false }).detail).toBe('no runs in this project');
    });

    it('shows a dash and no trend when runs are hidden from the viewer', () => {
        expect(runsTile(last30, 0, { runsVisible: false, runsError: false })).toEqual({
            value: '—',
            detail: 'runs are not available to you',
            trend: undefined,
        });
    });

    it('says the runs could not be loaded when the request failed', () => {
        expect(runsTile(last30, 0, { runsVisible: true, runsError: true })).toEqual({
            value: '—',
            detail: 'could not load runs',
            trend: undefined,
        });
    });
});

describe('computeTile', () => {
    it('shows the rounded hours and trend', () => {
        expect(computeTile(last30, { runsVisible: true, runsError: false })).toEqual({
            value: '5 h',
            detail: 'no earlier runs to compare',
            trend: [2, 3],
        });
    });

    it('shows the same dash as the runs tile when runs are hidden or failed', () => {
        expect(computeTile(last30, { runsVisible: false, runsError: false })).toMatchObject({
            value: '—',
            detail: 'runs are not available to you',
        });
        expect(computeTile(last30, { runsVisible: true, runsError: true })).toMatchObject({
            value: '—',
            detail: 'could not load runs',
        });
    });
});

describe('derivativesTile', () => {
    it('counts the derivative types and sessions', () => {
        expect(derivativesTile(summary, false)).toEqual({
            value: '3',
            detail: 'types · updated just now',
            extra: '2 sessions',
        });
    });

    it('leaves out sessions when the project has none', () => {
        expect(derivativesTile({ ...summary, hasSessions: false }, false).extra).toBeUndefined();
    });

    it('says the dashboard is not built yet when there is no summary', () => {
        expect(derivativesTile(null, false)).toEqual({ value: '—', detail: 'dashboard not built yet' });
    });

    it('says the dashboard is unavailable when the summary request failed', () => {
        expect(derivativesTile(null, true)).toEqual({ value: '—', detail: 'dashboard unavailable' });
    });
});
