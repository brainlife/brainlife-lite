import { IResource } from '@/models/Resource.model';
import { act, renderHook } from '@testing-library/react';
import useResourcesFilter, { filterResourcesBySearch, useMyResourcesFilter } from './useResourcesFilter';

type ResourceTestOverrides = Omit<Partial<IResource>, 'config'> & {
    config?: Partial<NonNullable<IResource['config']>>;
};

function buildResource(overrides: ResourceTestOverrides = {}): IResource {
    const { config, ...rest } = overrides;

    return {
        _id: 'resource-1',
        name: 'Alpha Cluster',
        avatar: '',
        active: true,
        config: { services: [], desc: 'First resource', ...config },
        ...rest,
    };
}

const sampleResources: IResource[] = [
    buildResource({ _id: '1', name: 'Zeta Cluster', config: { desc: 'GPU node' } }),
    buildResource({ _id: '2', name: 'Alpha Server', config: { desc: 'CPU node' } }),
    buildResource({ _id: '3', name: 'Beta Queue', config: { desc: 'Batch system' } }),
];

describe('filterResourcesBySearch', () => {
    it('returns all resources when search is empty', () => {
        expect(filterResourcesBySearch(sampleResources, '')).toEqual(sampleResources);
    });

    it('filters by name with case insensitivity', () => {
        expect(filterResourcesBySearch(sampleResources, 'ALPHA').map((resource) => resource._id)).toEqual(['2']);
    });

    it('filters by description', () => {
        expect(filterResourcesBySearch(sampleResources, 'gpu').map((resource) => resource._id)).toEqual(['1']);
    });

    it('returns an empty list when nothing matches', () => {
        expect(filterResourcesBySearch(sampleResources, 'nonexistent')).toEqual([]);
    });
});

describe('useResourcesFilter', () => {
    it('returns all resources when no search term is set', () => {
        const { result } = renderHook(() => useResourcesFilter(sampleResources));

        expect(result.current.filteredResources.map((resource) => resource._id)).toEqual(['1', '2', '3']);
    });

    it('filters resources by search term', () => {
        const { result } = renderHook(() => useResourcesFilter(sampleResources));

        act(() => {
            result.current.setSearchTerm('beta');
        });

        expect(result.current.filteredResources.map((resource) => resource._id)).toEqual(['3']);
    });
});

describe('useMyResourcesFilter', () => {
    const mineResources = [buildResource({ _id: 'mine-1', name: 'Mine Alpha' })];
    const administratedResources = [buildResource({ _id: 'admin-1', name: 'Admin Gamma' })];
    const sharedResources = [buildResource({ _id: 'shared-1', name: 'Shared Beta' })];

    it('returns all sections when no search term is set', () => {
        const { result } = renderHook(() =>
            useMyResourcesFilter({
                mine: mineResources,
                administrated: administratedResources,
                shared: sharedResources,
            })
        );

        expect(result.current.filteredResources.mine.map((resource) => resource._id)).toEqual(['mine-1']);
        expect(result.current.filteredResources.administrated.map((resource) => resource._id)).toEqual(['admin-1']);
        expect(result.current.filteredResources.shared.map((resource) => resource._id)).toEqual(['shared-1']);
    });

    it('filters each section independently by search term', () => {
        const { result } = renderHook(() =>
            useMyResourcesFilter({
                mine: mineResources,
                administrated: administratedResources,
                shared: sharedResources,
            })
        );

        act(() => {
            result.current.setSearchTerm('beta');
        });

        expect(result.current.filteredResources.mine).toEqual([]);
        expect(result.current.filteredResources.administrated).toEqual([]);
        expect(result.current.filteredResources.shared.map((resource) => resource._id)).toEqual(['shared-1']);
    });
});
