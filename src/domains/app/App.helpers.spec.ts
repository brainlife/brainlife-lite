import { describe, expect, it } from 'vitest';
import { IApp } from '@/domains/app/App.model';
import { fillMonthlyUsage, getAppsListPath, isAppAdmin, sortAppsByName } from './App.helpers';

describe('fillMonthlyUsage', () => {
    const now = new Date('2024-04-15T12:00:00Z');

    it('starts at the app creation month and fills empty months with zero', () => {
        const usage = [
            { month: '2024-01', runs: 2, users: 1 },
            { month: '2024-03', runs: 5, users: 2 },
        ];
        expect(fillMonthlyUsage(usage, '2023-12-20T00:00:00Z', now)).toEqual([
            { month: '2023-12', runs: 0, users: 0 },
            { month: '2024-01', runs: 2, users: 1 },
            { month: '2024-02', runs: 0, users: 0 },
            { month: '2024-03', runs: 5, users: 2 },
            { month: '2024-04', runs: 0, users: 0 },
        ]);
    });

    it('starts at the first month with usage when that is earlier than the creation date', () => {
        const months = fillMonthlyUsage([{ month: '2023-11', runs: 1, users: 1 }], '2024-02-01T00:00:00Z', now);
        expect(months.map((m) => m.month)).toEqual(['2023-11', '2023-12', '2024-01', '2024-02', '2024-03', '2024-04']);
    });

    it('returns nothing without a start month, or when the start is in the future', () => {
        expect(fillMonthlyUsage([], undefined, now)).toEqual([]);
        expect(fillMonthlyUsage([], 'not a date', now)).toEqual([]);
        expect(fillMonthlyUsage([], '2025-01-01T00:00:00Z', now)).toEqual([]);
    });
});

function buildApp(overrides: Partial<IApp> = {}): IApp {
    return {
        _id: 'app-1',
        name: 'Alpha App',
        desc: 'An app',
        inputs: [],
        outputs: [],
        ...overrides,
    };
}

describe('sortAppsByName', () => {
    it('sorts active apps before removed and deprecated apps, then by name', () => {
        const apps = [
            buildApp({ _id: '3', name: 'Zeta', removed: true }),
            buildApp({ _id: '2', name: 'Beta', deprecated_by: 'app-9' }),
            buildApp({ _id: '1', name: 'alpha' }),
            buildApp({ _id: '4', name: 'Gamma' }),
        ];

        expect(sortAppsByName(apps).map((app) => app._id)).toEqual(['1', '4', '2', '3']);
    });
});

describe('isAppAdmin', () => {
    it('returns true when the user is listed as an admin', () => {
        expect(isAppAdmin(buildApp({ admins: ['user-2'] }), 'user-2')).toBe(true);
    });

    it('returns false when the user is not an admin', () => {
        expect(isAppAdmin(buildApp({ admins: ['user-2'] }), 'user-1')).toBe(false);
        expect(isAppAdmin(buildApp({ admins: [] }), 'user-1')).toBe(false);
    });

    it('returns false when there is no user id', () => {
        expect(isAppAdmin(buildApp({ admins: ['user-2'] }), undefined)).toBe(false);
    });
});

describe('getAppsListPath', () => {
    it('returns the my apps list when the user is an admin of the app', () => {
        expect(getAppsListPath(buildApp({ user_id: 'user-1' }), 'user-1')).toBe('/apps?scope=public');
        expect(getAppsListPath(buildApp({ admins: ['user-2'] }), 'user-2')).toBe('/apps?scope=mine');
    });

    it('returns the public apps list otherwise', () => {
        expect(getAppsListPath(buildApp({ user_id: 'user-1' }), 'user-3')).toBe('/apps?scope=public');
        expect(getAppsListPath(undefined, 'user-1')).toBe('/apps?scope=public');
    });
});
