import { useAuth } from '@/app/AuthContext';
import { isPublicResource } from '@/domains/resource/Resource.helpers';
import { appQueries } from '@/domains/app/appQueries';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import {
    ProjectAccessFilter,
    ProjectSortBy,
    ProjectSortDirection,
    UserProjectsListParams,
    projectQueries,
} from '@/domains/project/projectQueries';
import { resourceQueries } from '@/domains/resource/resourceQueries';
import { IBrainlifeLiteProfile } from '@/domains/user/userQueries';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { IApp } from '@/domains/app/App.model';
import { IResource } from '@/domains/resource/Resource.model';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import {
    buildProjectAppFilterOptions,
    buildProjectDatatypeFilterOptions,
    extractProjectAppIds,
    extractProjectDatatypeIds,
    extractProjectUserIds,
} from './useSearchMyProjects.helpers';

export type { ProjectAccessFilter, ProjectSortBy, ProjectSortDirection };

export interface IMyProjectsFilters {
    search: string;
    apps: IApp[];
    datatypes: IDataType[];
    users: IBrainlifeLiteProfile[];
    resources: IResource[];
    access: ProjectAccessFilter | '';
    sortBy: ProjectSortBy;
    sortDirection: ProjectSortDirection;
}

export const EMPTY_MY_PROJECTS_FILTERS: IMyProjectsFilters = {
    search: '',
    apps: [],
    datatypes: [],
    users: [],
    resources: [],
    access: '',
    sortBy: 'update_date',
    sortDirection: 'desc',
};

function buildResourceFilter(resources: IResource[]): UserProjectsListParams['resourceFilter'] {
    if (resources.length === 0) return undefined;

    const groupIds = new Set<number>();
    let includePublicCapable = false;

    resources.forEach((resource) => {
        if (isPublicResource(resource)) {
            includePublicCapable = true;
            return;
        }
        (resource.gids ?? []).forEach((groupId) => groupIds.add(groupId));
    });

    if (!includePublicCapable && groupIds.size === 0) return undefined;

    return {
        includePublicCapable,
        groupIds: Array.from(groupIds),
    };
}

function useSearchMyProjects() {
    const { auth } = useAuth();
    const userSub = auth.payload.sub?.toString();
    const [filters, setFilters] = useState<IMyProjectsFilters>(EMPTY_MY_PROJECTS_FILTERS);

    const listParams = useMemo<UserProjectsListParams>(
        () => ({
            search: filters.search,
            access: filters.access,
            sortBy: filters.sortBy,
            sortDirection: filters.sortDirection,
            skip: 0,
            limit: 0,
            appIds: filters.apps.map((app) => app._id ?? '').filter(Boolean),
            datatypeIds: filters.datatypes.map((datatype) => datatype._id ?? '').filter(Boolean),
            userIds: filters.users.map((user) => user.sub?.toString() ?? '').filter(Boolean),
            resourceFilter: buildResourceFilter(filters.resources),
        }),
        [filters]
    );

    const { data, isLoading, isFetching, isError } = useQuery(
        projectQueries.list.userProjectsPaginated(userSub, listParams)
    );
    const { data: referencedUserProjects, isLoading: isLoadingReferencedUsers } = useQuery(
        projectQueries.list.referencedUserProjects(userSub)
    );
    const referencedUserIds = useMemo(
        () => (referencedUserProjects ? extractProjectUserIds(referencedUserProjects) : []),
        [referencedUserProjects]
    );
    const { data: referencedProjectStats, isLoading: isLoadingProjectStats } = useQuery(
        projectQueries.list.referencedProjectStats(userSub, listParams)
    );
    const appIds = useMemo(
        () => (referencedProjectStats ? extractProjectAppIds(referencedProjectStats).sort() : []),
        [referencedProjectStats]
    );
    const datatypeIds = useMemo(
        () => (referencedProjectStats ? extractProjectDatatypeIds(referencedProjectStats).sort() : []),
        [referencedProjectStats]
    );
    const { data: datatypesMap, isLoading: isLoadingDatatypeMap } = useQuery(datatypeQueries.datatypeMap());
    const { data: resourcesData, isLoading: isLoadingResources } = useQuery(resourceQueries.list());
    const { data: appsData, isLoading: isLoadingAppsById } = useQuery(appQueries.byIds.ids(appIds, false));
    const projects = data?.projects ?? [];
    const count = data?.count ?? 0;

    const filterOptions = useMemo(
        () => ({
            apps: buildProjectAppFilterOptions(appIds, appsData?.apps ?? []),
            datatypes: buildProjectDatatypeFilterOptions(datatypeIds, datatypesMap),
            resources: resourcesData?.resources ?? [],
        }),
        [appIds, appsData?.apps, datatypeIds, datatypesMap, resourcesData?.resources]
    );

    const clearFilters = () => {
        setFilters(EMPTY_MY_PROJECTS_FILTERS);
    };

    const filtersActive =
        filters.search.trim().length > 0 ||
        filters.apps.length > 0 ||
        filters.datatypes.length > 0 ||
        filters.users.length > 0 ||
        filters.resources.length > 0 ||
        filters.access !== EMPTY_MY_PROJECTS_FILTERS.access;

    return {
        filters,
        setFilters,
        clearFilters,
        filterOptions,
        projects,
        filteredCount: count,
        totalCount: count,
        filtersActive,
        isLoading,
        isFetching,
        isError,
        isLoadingApps: isLoadingProjectStats || (appIds.length > 0 && isLoadingAppsById),
        isLoadingDatatypes: isLoadingProjectStats || isLoadingDatatypeMap,
        isLoadingResources,
        isLoadingReferencedUsers,
        referencedUserIds,
        hasNoProjects: !isLoading && !isError && !filtersActive && count === 0,
    };
}

export default useSearchMyProjects;
