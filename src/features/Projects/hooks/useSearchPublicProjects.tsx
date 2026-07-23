import { appQueries } from '@/hooks/appQueries';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { IBrainlifeLiteProfile, userQueries } from '@/hooks/userQueries';
import { IApp, IDataType } from '@/models/App.model';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { ProjectSortBy, ProjectSortDirection } from './useSearchMyProjects';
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

function useSearchPublicProjects() {
    const { auth } = useAuth();
    const userSub = auth.payload.sub?.toString() ?? '';
    const { data, isLoading, isError } = useQuery(projectQueries.list.public(userSub));
    const { data: datatypesMap, isLoading: isLoadingDatatypes } = useQuery(datatypeQueries.datatypeMap());
    const [filters, setFilters] = useState<IPublicProjectsFilters>(EMPTY_PUBLIC_PROJECTS_FILTERS);

    const projects = useMemo(() => data ?? [], [data]);

    const appIds = useMemo(() => extractProjectAppIds(projects), [projects]);
    const { data: appsData, isLoading: isLoadingApps } = useQuery(appQueries.byIds.ids(appIds, false));
    const appFilterOptions = useMemo(
        () => buildProjectAppFilterOptions(appIds, appsData?.apps ?? []),
        [appIds, appsData?.apps]
    );

    const datatypeIds = useMemo(() => extractProjectDatatypeIds(projects), [projects]);
    const datatypeFilterOptions = useMemo(
        () => buildProjectDatatypeFilterOptions(datatypeIds, datatypesMap),
        [datatypeIds, datatypesMap]
    );

    const userIds = useMemo(() => extractProjectUserIds(projects), [projects]);
    const { data: usersData, isLoading: isLoadingUsers } = useQuery(userQueries.byIds.ids([], true));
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

    const filteredProjects = useMemo(
        () =>
            filterMyProjects(projects, {
                ...filters,
                resources: [],
                access: '',
            }),
        [projects, filters]
    );

    return {
        filters,
        setFilters,
        clearFilters: () => setFilters(EMPTY_PUBLIC_PROJECTS_FILTERS),
        filterOptions,
        projects,
        filteredProjects,
        filteredCount: filteredProjects.length,
        totalCount: projects.length,
        isLoading,
        isError,
        isLoadingApps,
        isLoadingDatatypes,
        isLoadingUsers,
        hasNoProjects: !isLoading && !isError && projects.length === 0,
    };
}

export default useSearchPublicProjects;
