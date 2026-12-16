import { useAuth } from '@/app/AuthContext';
import { appQueries } from '@/domains/app/appQueries';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { ProjectSortBy, ProjectSortDirection, projectQueries } from '@/domains/project/projectQueries';
import { IBrainlifeLiteProfile } from '@/domains/user/userQueries';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { IApp } from '@/domains/app/App.model';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import {
    buildProjectAppFilterOptions,
    buildProjectDatatypeFilterOptions,
    extractProjectAppIds,
    extractProjectDatatypeIds,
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

function useSearchPublicProjects() {
    const { auth } = useAuth();
    const userSub = auth.payload.sub?.toString();
    const [filters, setFilters] = useState<IPublicProjectsFilters>(EMPTY_PUBLIC_PROJECTS_FILTERS);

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

    const filterOptions = useMemo(
        () => ({
            apps: appFilterOptions,
            datatypes: datatypeFilterOptions,
        }),
        [appFilterOptions, datatypeFilterOptions]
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

    const clearFilters = () => {
        setFilters(EMPTY_PUBLIC_PROJECTS_FILTERS);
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
        projects: filteredProjects,
        filteredCount: filteredProjects.length,
        totalCount: queriedProjects.length,
        filtersActive,
        isLoading,
        isFetching,
        isError,
        isLoadingApps,
        isLoadingDatatypes,
        hasNoProjects: !isLoading && !isError && !filtersActive && queriedProjects.length === 0,
    };
}

export default useSearchPublicProjects;
