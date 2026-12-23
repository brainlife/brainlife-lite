import { IBrainlifeLiteProfile } from '@/domains/user/userQueries';
import { IResource } from '@/domains/resource/Resource.model';
import { useMemo, useState } from 'react';
import { isResourceAdmin, isResourceOwner } from '@/domains/resource/Resource.helpers';

type ResourceListStatus = 'healthy' | 'failed' | 'inactive' | 'unknown';
export type ResourceStatusFilter = ResourceListStatus | '';

export interface IMyResourcesFilters {
    search: string;
    status: ResourceStatusFilter;
    users: IBrainlifeLiteProfile[];
}

export const EMPTY_MY_RESOURCES_FILTERS: IMyResourcesFilters = {
    search: '',
    status: '',
    users: [],
};

function getResourceListStatus(resource: IResource): ResourceListStatus {
    if (!resource.active) return 'inactive';
    if (resource.status === 'failed') return 'failed';
    if (resource.status === 'ok') return 'healthy';
    return 'unknown';
}

function resourceMatchesUsers(resource: IResource, userIds: string[]): boolean {
    if (userIds.length === 0) return true;
    return userIds.some((userId) => isResourceOwner(resource, userId) || isResourceAdmin(resource, userId));
}

export function filterResourcesBySearch(resources: IResource[], searchTerm: string): IResource[] {
    return filterMyResources(resources, { search: searchTerm, status: '', userIds: [] });
}

export function filterMyResources(
    resources: IResource[],
    filters: { search: string; status: ResourceStatusFilter; userIds: string[] }
): IResource[] {
    const normalizedSearch = filters.search.trim().toLowerCase();

    return resources.filter((resource) => {
        if (filters.status && getResourceListStatus(resource) !== filters.status) return false;
        if (!resourceMatchesUsers(resource, filters.userIds)) return false;
        if (!normalizedSearch) return true;

        const name = resource.name?.toLowerCase() ?? '';
        const description = resource.config?.desc?.toLowerCase() ?? '';
        return name.includes(normalizedSearch) || description.includes(normalizedSearch);
    });
}

function useResourcesFilter(resources: IResource[]) {
    const [searchTerm, setSearchTerm] = useState('');
    const [status, setStatus] = useState<ResourceStatusFilter>('');

    const filteredResources = useMemo(
        () => filterMyResources(resources, { search: searchTerm, status, userIds: [] }),
        [resources, searchTerm, status]
    );

    return {
        searchTerm,
        setSearchTerm,
        status,
        setStatus,
        filteredResources,
        filtersActive: status !== '',
    };
}

type MyResourcesSections = {
    mine: IResource[];
    administrated: IResource[];
    shared: IResource[];
    /** an organization's private resources; none when left out */
    organization?: IResource[];
};

const NO_RESOURCES: IResource[] = [];

export function useMyResourcesFilter({
    mine,
    administrated,
    shared,
    organization = NO_RESOURCES,
}: MyResourcesSections) {
    const [filters, setFilters] = useState<IMyResourcesFilters>(EMPTY_MY_RESOURCES_FILTERS);
    const userIds = useMemo(
        () => filters.users.map((user) => user.sub?.toString() ?? '').filter(Boolean),
        [filters.users]
    );

    const filteredResources = useMemo(() => {
        const sectionFilters = { search: filters.search, status: filters.status, userIds };
        return {
            mine: filterMyResources(mine, sectionFilters),
            administrated: filterMyResources(administrated, sectionFilters),
            shared: filterMyResources(shared, sectionFilters),
            organization: filterMyResources(organization, sectionFilters),
        };
    }, [mine, administrated, shared, organization, filters.search, filters.status, userIds]);

    const clearFilters = () => setFilters(EMPTY_MY_RESOURCES_FILTERS);

    const filtersActive = filters.status !== '' || filters.users.length > 0;

    return {
        filters,
        setFilters,
        clearFilters,
        filteredResources,
        filtersActive,
    };
}

export default useResourcesFilter;
