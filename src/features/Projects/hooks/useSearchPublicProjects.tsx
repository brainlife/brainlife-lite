import { useAuth } from '@/contexts/AuthContext';
import { appQueries } from '@/hooks/appQueries';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { ProjectSortBy, ProjectSortDirection, projectQueries } from '@/hooks/projectQueries';
import { IBrainlifeLiteProfile, userQueries } from '@/hooks/userQueries';
import { IApp, IDataType } from '@/models/App.model';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import {
    buildProjectAppFilterOptions,
    buildProjectDatatypeFilterOptions,
    buildProjectUserFilterOptions,
    extractProjectAppIds,
    extractProjectDatatypeIds,
    extractProjectUserIds,
    filterMyProjects,
} from './useSearchMyProjects.helpers';

export interface IPublicProjectsFilters {
    search: string;
    apps: IApp[];
    datatypes: IDataType[];
    users: IBrainlifeLiteProfile[];
    sortBy: ProjectSortBy;
    sortDirection: ProjectSortDirection;
}

export const EMPTY_PUBLIC_PROJECTS_FILTERS: IPublicProjectsFilters = {
    search: '',
    apps: [],
    datatypes: [],
    users: [],
    sortBy: 'update_date',
    sortDirection: 'desc',
};

const DEFAULT_PAGE_SIZE = 20;
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;

function useSearchPublicProjects() {
    const { auth } = useAuth();
    const userSub = auth.payload.sub?.toString();
    const [filters, setFiltersState] = useState<IPublicProjectsFilters>(EMPTY_PUBLIC_PROJECTS_FILTERS);
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSizeState] = useState(DEFAULT_PAGE_SIZE);

    const { data, isLoading, isFetching, isError } = useQuery(
        projectQueries.list.publicProjectsQuery(filters.search, userSub)
    );
    const { data: datatypesMap, isLoading: isLoadingDatatypes } = useQuery(datatypeQueries.datatypeMap());

    const queriedProjects = useMemo(() => data ?? [], [data]);

    const appIds = useMemo(() => extractProjectAppIds(queriedProjects), [queriedProjects]);
    const { data: appsData, isLoading: isLoadingApps } = useQuery(appQueries.byIds.ids(appIds, false));
    const appFilterOptions = useMemo(
        () => buildProjectAppFilterOptions(appIds, appsData?.apps ?? []),
        [appIds, appsData?.apps]
    );

    const datatypeIds = useMemo(() => extractProjectDatatypeIds(queriedProjects), [queriedProjects]);
    const datatypeFilterOptions = useMemo(
        () => buildProjectDatatypeFilterOptions(datatypeIds, datatypesMap),
        [datatypeIds, datatypesMap]
    );

    const userIds = useMemo(() => extractProjectUserIds(queriedProjects), [queriedProjects]);
    const { data: usersData, isLoading: isLoadingUsers } = useQuery(userQueries.byIds.ids(userIds, false));
    const userFilterOptions = useMemo(
        () => buildProjectUserFilterOptions(userIds, usersData?.profiles ?? []),
        [userIds, usersData?.profiles]
    );

    const filterOptions = useMemo(
        () => ({
            apps: appFilterOptions,
            datatypes: datatypeFilterOptions,
            users: userFilterOptions,
        }),
        [appFilterOptions, datatypeFilterOptions, userFilterOptions]
    );

    // Search is applied by `/project/query`; only side filters + sort run client-side.
    const filteredProjects = useMemo(
        () =>
            filterMyProjects(queriedProjects, {
                ...filters,
                search: '',
                resources: [],
                access: '',
            }),
        [queriedProjects, filters]
    );

    const count = filteredProjects.length;
    const pageCount = count === 0 ? 0 : Math.ceil(count / pageSize);
    const projects = useMemo(() => {
        const start = pageIndex * pageSize;
        return filteredProjects.slice(start, start + pageSize);
    }, [filteredProjects, pageIndex, pageSize]);

    useEffect(() => {
        if (pageCount > 0 && pageIndex > pageCount - 1) {
            setPageIndex(pageCount - 1);
        }
    }, [pageCount, pageIndex]);

    const setFilters = (nextFilters: IPublicProjectsFilters) => {
        setFiltersState(nextFilters);
        setPageIndex(0);
    };

    const clearFilters = () => {
        setFiltersState(EMPTY_PUBLIC_PROJECTS_FILTERS);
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
        filters.users.length > 0;

    return {
        filters,
        setFilters,
        clearFilters,
        filterOptions,
        projects,
        filteredCount: count,
        totalCount: queriedProjects.length,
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
        hasNoProjects: !isLoading && !isError && !filtersActive && queriedProjects.length === 0,
    };
}

export default useSearchPublicProjects;
