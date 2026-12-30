import { IResource } from '@/domains/resource/Resource.model';
import { act, renderHook } from '@testing-library/react';
import { IBrainlifeLiteProfile } from '@/domains/user/userQueries';
import useResourcesFilter, {
    EMPTY_MY_RESOURCES_FILTERS,
    filterMyResources,
    filterResourcesBySearch,
    useMyResourcesFilter,
} from './useResourcesFilter';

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

    it('filters resources by health and combines that with search', () => {
        const resources = [
            buildResource({ _id: 'healthy', name: 'Healthy Cluster', active: true, status: 'ok' }),
            buildResource({ _id: 'failed', name: 'Failed Cluster', active: true, status: 'failed' }),
        ];
        const { result } = renderHook(() => useResourcesFilter(resources));

        act(() => {
            result.current.setStatus('healthy');
        });

        expect(result.current.filtersActive).toBe(true);
        expect(result.current.filteredResources.map((resource) => resource._id)).toEqual(['healthy']);

        act(() => {
            result.current.setSearchTerm('failed');
        });

        expect(result.current.filteredResources).toEqual([]);
    });
});

describe('filterMyResources', () => {
    const resources: IResource[] = [
        buildResource({ _id: 'healthy', name: 'Healthy', active: true, status: 'ok', user_id: 'owner-1' }),
        buildResource({
            _id: 'failed',
            name: 'Failed',
            active: true,
            status: 'failed',
            user_id: 'owner-2',
            admins: ['admin-1'],
        }),
        buildResource({ _id: 'inactive', name: 'Inactive', active: false, status: 'ok', user_id: 'owner-1' }),
        buildResource({ _id: 'unknown', name: 'Unknown', active: true, user_id: 'owner-3' }),
    ];

    it('filters by status, treating an inactive resource as inactive even when status is ok', () => {
        expect(
            filterMyResources(resources, { search: '', status: 'healthy', userIds: [] }).map((resource) => resource._id)
        ).toEqual(['healthy']);
        expect(
            filterMyResources(resources, { search: '', status: 'inactive', userIds: [] }).map(
                (resource) => resource._id
            )
        ).toEqual(['inactive']);
        expect(
            filterMyResources(resources, { search: '', status: 'unknown', userIds: [] }).map((resource) => resource._id)
        ).toEqual(['unknown']);
    });

    it('filters by owner or admin', () => {
        expect(
            filterMyResources(resources, { search: '', status: '', userIds: ['owner-1'] }).map(
                (resource) => resource._id
            )
        ).toEqual(['healthy', 'inactive']);
        expect(
            filterMyResources(resources, { search: '', status: '', userIds: ['admin-1'] }).map(
                (resource) => resource._id
            )
        ).toEqual(['failed']);
    });

    it('applies search, status, and users together', () => {
        expect(
            filterMyResources(resources, { search: 'healthy', status: 'healthy', userIds: ['owner-1'] }).map(
                (resource) => resource._id
            )
        ).toEqual(['healthy']);
    });
});

describe('useMyResourcesFilter', () => {
    const mineResources = [buildResource({ _id: 'mine-1', name: 'Mine Alpha', active: true, status: 'ok' })];
    const administratedResources = [
        buildResource({ _id: 'admin-1', name: 'Admin Gamma', active: true, status: 'failed' }),
    ];
    const sharedResources = [buildResource({ _id: 'shared-1', name: 'Shared Beta', active: false })];

    it('returns all sections when no filters are set', () => {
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
        expect(result.current.filtersActive).toBe(false);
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
            result.current.setFilters({ ...result.current.filters, search: 'beta' });
        });

        expect(result.current.filteredResources.mine).toEqual([]);
        expect(result.current.filteredResources.administrated).toEqual([]);
        expect(result.current.filteredResources.shared.map((resource) => resource._id)).toEqual(['shared-1']);
        expect(result.current.filtersActive).toBe(false);
    });

    it('filters each section by status and clears back to the full lists', () => {
        const { result } = renderHook(() =>
            useMyResourcesFilter({
                mine: mineResources,
                administrated: administratedResources,
                shared: sharedResources,
            })
        );

        act(() => {
            result.current.setFilters({ ...EMPTY_MY_RESOURCES_FILTERS, status: 'failed' });
        });

        expect(result.current.filtersActive).toBe(true);
        expect(result.current.filteredResources.mine).toEqual([]);
        expect(result.current.filteredResources.administrated.map((resource) => resource._id)).toEqual(['admin-1']);
        expect(result.current.filteredResources.shared).toEqual([]);

        act(() => {
            result.current.clearFilters();
        });

        expect(result.current.filters).toEqual(EMPTY_MY_RESOURCES_FILTERS);
        expect(result.current.filteredResources.mine.map((resource) => resource._id)).toEqual(['mine-1']);
    });

    it('filters by the selected user sub', () => {
        const owned = [buildResource({ _id: 'owned', name: 'Owned', user_id: '42', active: true, status: 'ok' })];
        const { result } = renderHook(() =>
            useMyResourcesFilter({
                mine: owned,
                administrated: [],
                shared: [],
            })
        );

        act(() => {
            result.current.setFilters({
                ...EMPTY_MY_RESOURCES_FILTERS,
                users: [{ sub: 42, fullname: 'Ada' } as IBrainlifeLiteProfile],
            });
        });

        expect(result.current.filteredResources.mine.map((resource) => resource._id)).toEqual(['owned']);
        expect(result.current.filtersActive).toBe(true);
    });

    it('filters organization resources with the same filters as the other sections', () => {
        const organizationResources = [
            buildResource({ _id: 'org-1', name: 'Lab Beta', active: true, status: 'ok', organization: 'o1' }),
            buildResource({ _id: 'org-2', name: 'Lab Delta', active: true, status: 'ok', organization: 'o1' }),
        ];
        const { result } = renderHook(() =>
            useMyResourcesFilter({
                mine: mineResources,
                administrated: administratedResources,
                shared: sharedResources,
                organization: organizationResources,
            })
        );

        expect(result.current.filteredResources.organization.map((resource) => resource._id)).toEqual([
            'org-1',
            'org-2',
        ]);

        act(() => {
            result.current.setFilters({ ...result.current.filters, search: 'beta' });
        });

        expect(result.current.filteredResources.organization.map((resource) => resource._id)).toEqual(['org-1']);
    });
});
