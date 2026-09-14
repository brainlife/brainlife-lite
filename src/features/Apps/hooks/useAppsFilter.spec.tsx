import { IApp } from '@/models/App.model';
import { act, renderHook } from '@testing-library/react';
import useAppsFilter, { filterAppsByName } from './useAppsFilter';

function buildApp(overrides: Partial<IApp> = {}): IApp {
    return {
        _id: 'app-1',
        name: 'Alpha App',
        desc: 'First app',
        inputs: [],
        outputs: [],
        ...overrides,
    };
}

const sampleApps: IApp[] = [
    buildApp({ _id: '1', name: 'Zeta App', desc: 'GPU workflow' }),
    buildApp({ _id: '2', name: 'Alpha App', desc: 'CPU workflow' }),
    buildApp({ _id: '3', name: 'Beta App', desc: 'Batch system' }),
];

describe('filterAppsByName', () => {
    it('returns all apps when search is empty', () => {
        expect(filterAppsByName(sampleApps, '')).toEqual(sampleApps);
    });

    it('filters by name with case insensitivity', () => {
        expect(filterAppsByName(sampleApps, 'ALPHA').map((app) => app._id)).toEqual(['2']);
    });

    it('does not match description', () => {
        expect(filterAppsByName(sampleApps, 'gpu')).toEqual([]);
    });

    it('returns an empty list when nothing matches', () => {
        expect(filterAppsByName(sampleApps, 'nonexistent')).toEqual([]);
    });
});

describe('useAppsFilter', () => {
    it('returns all apps when no search term is set', () => {
        const { result } = renderHook(() => useAppsFilter(sampleApps));

        expect(result.current.filteredApps.map((app) => app._id)).toEqual(['1', '2', '3']);
    });

    it('filters apps by name', () => {
        const { result } = renderHook(() => useAppsFilter(sampleApps));

        act(() => {
            result.current.setSearchTerm('beta');
        });

        expect(result.current.filteredApps.map((app) => app._id)).toEqual(['3']);
    });
});
