import { appQueries } from '@/hooks/appQueries';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { resourceQueries } from '@/hooks/resourceQueries';
import { IBrainlifeLiteProfile, userQueries } from '@/hooks/userQueries';
import { IApp, IDataType } from '@/models/App.model';
import { IProject } from '@/models/Project.model';
import { IResource } from '@/models/Resource.model';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import {
    buildProjectAppFilterOptions,
    buildProjectDatatypeFilterOptions,
    buildProjectUserFilterOptions,
    extractProjectAppIds,
    extractProjectDatatypeIds,
    extractProjectUserIds,
    filterMyProjects,
} from './useSearchMyProjects.helpers';

export type ProjectAccessFilter = 'public' | 'private_listed' | 'private';
export type ProjectSortBy = 'create_date' | 'update_date' | 'name';
export type ProjectSortDirection = 'asc' | 'desc';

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

function useSearchMyProjects() {
    const { auth } = useAuth();
    const userSub = auth.payload.sub?.toString();
    const { data, isLoading, isError } = useQuery(projectQueries.list.userProjects(userSub));
    const { data: datatypesMap, isLoading: isLoadingDatatypes } = useQuery(datatypeQueries.datatypeMap());
    const { data: resourcesData, isLoading: isLoadingResources } = useQuery(resourceQueries.list());
    const [filters, setFilters] = useState<IMyProjectsFilters>(EMPTY_MY_PROJECTS_FILTERS);

    const iOwnProjects = useMemo(() => [...(data?.iOwn || [])], [data]);
    const adminProjects = useMemo(() => [...(data?.adminOf || [])], [data]);
    const memberOfProjects = useMemo(() => [...(data?.memberOf || [])], [data]);
    const guestOfProjects = useMemo(() => [...(data?.guestOf || [])], [data]);
    const allProjects = useMemo(() => {
        const projectsById = new Map<string, IProject>();
        [...iOwnProjects, ...adminProjects, ...memberOfProjects, ...guestOfProjects].forEach((project) => {
            if (project._id) projectsById.set(project._id, project);
        });
        return Array.from(projectsById.values());
    }, [iOwnProjects, adminProjects, memberOfProjects, guestOfProjects]);

    const appIds = useMemo(() => extractProjectAppIds(allProjects), [allProjects]);
    const { data: appsData, isLoading: isLoadingApps } = useQuery(appQueries.byIds.ids(appIds, false));
    const appFilterOptions = useMemo(
        () => buildProjectAppFilterOptions(appIds, appsData?.apps ?? []),
        [appIds, appsData?.apps]
    );

    const datatypeIds = useMemo(() => extractProjectDatatypeIds(allProjects), [allProjects]);
    const datatypeFilterOptions = useMemo(
        () => buildProjectDatatypeFilterOptions(datatypeIds, datatypesMap),
        [datatypeIds, datatypesMap]
    );

    const userIds = useMemo(() => extractProjectUserIds(allProjects), [allProjects]);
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
            resources: resourcesData?.resources ?? [],
        }),
        [appFilterOptions, datatypeFilterOptions, userFilterOptions, resourcesData?.resources]
    );

    const filteredIOwn = useMemo(() => filterMyProjects(iOwnProjects, filters), [iOwnProjects, filters]);
    const filteredOwned = useMemo(() => filterMyProjects(adminProjects, filters), [adminProjects, filters]);
    const filteredMemberOf = useMemo(() => filterMyProjects(memberOfProjects, filters), [memberOfProjects, filters]);
    const filteredGuestOf = useMemo(() => filterMyProjects(guestOfProjects, filters), [guestOfProjects, filters]);

    const filteredCount = useMemo(() => {
        const filteredIds = new Set<string>();
        [...filteredIOwn, ...filteredOwned, ...filteredMemberOf, ...filteredGuestOf].forEach((project) => {
            if (project._id) filteredIds.add(project._id);
        });
        return filteredIds.size;
    }, [filteredIOwn, filteredOwned, filteredMemberOf, filteredGuestOf]);
    const totalCount = allProjects.length;

    return {
        filters,
        setFilters,
        clearFilters: () => setFilters(EMPTY_MY_PROJECTS_FILTERS),
        filterOptions,
        iOwnProjects,
        adminProjects,
        memberOfProjects,
        guestOfProjects,
        filteredProjects: {
            iOwn: filteredIOwn,
            owned: filteredOwned,
            memberOf: filteredMemberOf,
            guestOf: filteredGuestOf,
        },
        filteredCount,
        totalCount,
        isLoading,
        isError,
        isLoadingApps,
        isLoadingDatatypes,
        isLoadingUsers,
        isLoadingResources,
        hasNoProjects: !isLoading && !isError && totalCount === 0,
    };
}

export default useSearchMyProjects;
