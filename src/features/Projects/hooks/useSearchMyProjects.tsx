import { getUserLabel } from '@/components/selectors/UserSelector';
import { useAuth } from '@/contexts/AuthContext';
import { isPublicResource } from '@/features/Resources/ResourcesPage.helpers';
import { appQueries } from '@/hooks/appQueries';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import {
    ProjectAccessFilter,
    ProjectSortBy,
    ProjectSortDirection,
    UserProjectsListParams,
    projectQueries,
} from '@/hooks/projectQueries';
import { resourceQueries } from '@/hooks/resourceQueries';
import { IBrainlifeLiteProfile, userQueries } from '@/hooks/userQueries';
import { IApp, IDataType } from '@/models/App.model';
import { IResource } from '@/models/Resource.model';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';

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

const DEFAULT_PAGE_SIZE = 20;
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;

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
    const [filters, setFiltersState] = useState<IMyProjectsFilters>(EMPTY_MY_PROJECTS_FILTERS);
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSizeState] = useState(DEFAULT_PAGE_SIZE);

    const listParams = useMemo<UserProjectsListParams>(
        () => ({
            search: filters.search,
            access: filters.access,
            sortBy: filters.sortBy,
            sortDirection: filters.sortDirection,
            skip: pageIndex * pageSize,
            limit: pageSize,
            appIds: filters.apps.map((app) => app._id ?? '').filter(Boolean),
            datatypeIds: filters.datatypes.map((datatype) => datatype._id ?? '').filter(Boolean),
            userIds: filters.users.map((user) => user.sub?.toString() ?? '').filter(Boolean),
            resourceFilter: buildResourceFilter(filters.resources),
        }),
        [filters, pageIndex, pageSize]
    );

    const { data, isLoading, isFetching, isError } = useQuery(
        projectQueries.list.userProjectsPaginated(userSub, listParams)
    );
    const { data: datatypesMap, isLoading: isLoadingDatatypes } = useQuery(datatypeQueries.datatypeMap());
    const { data: resourcesData, isLoading: isLoadingResources } = useQuery(resourceQueries.list());
    const { data: appsData, isLoading: isLoadingApps } = useQuery(appQueries.byIds.ids([], true));
    const { data: usersData, isLoading: isLoadingUsers } = useQuery(userQueries.byIds.ids([], true));

    const projects = data?.projects ?? [];
    const count = data?.count ?? 0;
    const pageCount = count === 0 ? 0 : Math.ceil(count / pageSize);

    useEffect(() => {
        if (pageCount > 0 && pageIndex > pageCount - 1) {
            setPageIndex(pageCount - 1);
        }
    }, [pageCount, pageIndex]);

    const filterOptions = useMemo(
        () => ({
            apps: [...(appsData?.apps ?? [])].sort((left, right) =>
                (left.name || left._id || '').localeCompare(right.name || right._id || '', undefined, {
                    sensitivity: 'base',
                })
            ),
            datatypes: Array.from(datatypesMap?.values() ?? [])
                .map((entry) => entry.datatype)
                .filter((datatype): datatype is IDataType => !!datatype?._id)
                .sort((left, right) =>
                    (left.name ?? '').localeCompare(right.name ?? '', undefined, { sensitivity: 'base' })
                ),
            users: [...(usersData?.profiles ?? [])].sort((left, right) =>
                getUserLabel(left).localeCompare(getUserLabel(right), undefined, { sensitivity: 'base' })
            ),
            resources: resourcesData?.resources ?? [],
        }),
        [appsData?.apps, datatypesMap, usersData?.profiles, resourcesData?.resources]
    );

    const setFilters = (nextFilters: IMyProjectsFilters) => {
        setFiltersState(nextFilters);
        setPageIndex(0);
    };

    const clearFilters = () => {
        setFiltersState(EMPTY_MY_PROJECTS_FILTERS);
        setPageIndex(0);
    };

    const setPage = (nextPageIndex: number) => {
        if (pageCount === 0) {
            setPageIndex(0);
            return;
        }
        setPageIndex(Math.min(Math.max(nextPageIndex, 0), pageCount - 1));
    };

    const setPageSize = (nextPageSize: number) => {
        setPageSizeState(nextPageSize);
        setPageIndex(0);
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
        pageIndex,
        pageSize,
        pageCount,
        pageSizeOptions: PAGE_SIZE_OPTIONS,
        setPage,
        setPageSize,
        filtersActive,
        isLoading,
        isFetching,
        isError,
        isLoadingApps,
        isLoadingDatatypes,
        isLoadingUsers,
        isLoadingResources,
        hasNoProjects: !isLoading && !isError && !filtersActive && count === 0,
    };
}

export default useSearchMyProjects;
