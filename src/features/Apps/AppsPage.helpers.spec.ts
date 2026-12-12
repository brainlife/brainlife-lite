import { IApp } from '@/domains/app/App.model';
import { describe, expect, it } from 'vitest';
import { getAppsListPath, isAppAdmin, sortAppsByName } from './AppsPage.helpers';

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

describe('isAppAdmin', () => {
    it('returns true when the user is listed as an admin', () => {
        expect(isAppAdmin(buildApp({ admins: ['user-2'] }), 'user-2')).toBe(true);
    });

    it('returns false when the user is not an admin', () => {
        expect(isAppAdmin(buildApp({ admins: ['user-2'] }), 'user-1')).toBe(false);
        expect(isAppAdmin(buildApp({ admins: [] }), 'user-1')).toBe(false);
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
