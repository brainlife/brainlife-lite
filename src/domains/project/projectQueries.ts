import axiosInstance from '@/app/axios.config';
import { IApp } from '@/domains/app/App.model';
import { IDatatypeDetail, IProject } from './Project.model';
import { escapeRegExp } from '@/lib/escapeRegExp';
import { retryUnlessRefused } from '@/lib/queryRetry';
import { keepPreviousData, queryOptions } from '@tanstack/react-query';

export type IProjectLite = Pick<IProject, 'name' | 'group_id' | '_id' | 'access'>;

/** Project fields returned by `select: 'stats.apps.app stats.datasets.datatypes_detail.type'`. */
export type IProjectReferencedStats = {
    stats?: {
        apps?: { app?: IApp | string }[];
        datasets?: {
            datatypes_detail?: { type?: IDatatypeDetail['type'] }[];
        };
    };
};

export type ProjectAccessFilter = 'public' | 'private_listed' | 'private';
export type ProjectSortBy = 'create_date' | 'update_date' | 'name' | 'size' | 'subjects' | 'data_objects';
export type ProjectSortDirection = 'asc' | 'desc';

export type UserProjectsListParams = {
    search: string;
    access: ProjectAccessFilter | '';
    sortBy: ProjectSortBy;
    sortDirection: ProjectSortDirection;
    skip: number;
    limit: number;
    appIds: string[];
    datatypeIds: string[];
    userIds: string[];
    /** When set, projects must be usable by at least one selected resource. */
    resourceFilter?: {
        includePublicCapable: boolean;
        groupIds: number[];
    };
};

const UNFILTERED_USER_PROJECTS_FIND: Pick<
    UserProjectsListParams,
    'search' | 'access' | 'appIds' | 'datatypeIds' | 'userIds'
> = {
    search: '',
    access: '',
    appIds: [],
    datatypeIds: [],
    userIds: [],
};

function buildUserProjectsFind(
    userSub: string,
    params: Pick<UserProjectsListParams, 'search' | 'access' | 'appIds' | 'datatypeIds' | 'userIds' | 'resourceFilter'>
): Record<string, unknown> {
    const clauses: Record<string, unknown>[] = [
        { $or: [{ user_id: userSub }, { admins: userSub }, { members: userSub }, { guests: userSub }] },
        { removed: false },
    ];

    const searchQuery = params.search.trim();
    if (searchQuery) {
        const regex = { $regex: escapeRegExp(searchQuery), $options: 'i' };
        clauses.push({ $or: [{ name: regex }, { desc: regex }] });
    }

    if (params.access === 'public') {
        clauses.push({ access: 'public' });
    } else if (params.access === 'private_listed') {
        clauses.push({ access: 'private', listed: true });
    } else if (params.access === 'private') {
        clauses.push({ access: 'private', listed: { $ne: true } });
    }

    if (params.appIds.length > 0) {
        clauses.push({ 'stats.apps.app': { $in: params.appIds } });
    }

    if (params.datatypeIds.length > 0) {
        clauses.push({ 'stats.datasets.datatypes_detail.type': { $in: params.datatypeIds } });
    }

    if (params.userIds.length > 0) {
        clauses.push({
            $or: [
                { user_id: { $in: params.userIds } },
                { admins: { $in: params.userIds } },
                { members: { $in: params.userIds } },
                { guests: { $in: params.userIds } },
            ],
        });
    }

    if (params.resourceFilter) {
        const resourceClauses: Record<string, unknown>[] = [];
        if (params.resourceFilter.includePublicCapable) {
            resourceClauses.push({ noPublicResource: { $ne: true } });
        }
        if (params.resourceFilter.groupIds.length > 0) {
            resourceClauses.push({ group_id: { $in: params.resourceFilter.groupIds } });
        }
        if (resourceClauses.length === 1) {
            clauses.push(resourceClauses[0]);
        } else if (resourceClauses.length > 1) {
            clauses.push({ $or: resourceClauses });
        }
    }

    return clauses.length === 1 ? clauses[0] : { $and: clauses };
}

const PROJECT_SORT_FIELD: Record<ProjectSortBy, string> = {
    create_date: 'create_date',
    update_date: 'update_date',
    name: 'name',
    size: 'stats.datasets.size',
    subjects: 'stats.datasets.subject_count',
    data_objects: 'stats.datasets.count',
};

function buildUserProjectsSort(sortBy: ProjectSortBy, sortDirection: ProjectSortDirection): string {
    const field = PROJECT_SORT_FIELD[sortBy];
    return sortDirection === 'desc' ? `-${field}` : field;
}

export const getProjectByIdHelper = async (projectId: string | undefined) => {
    if (!projectId) return null;
    const res = await axiosInstance.get<{ count: number; projects: IProject[] }>(
        `${import.meta.env.VITE_WAREHOUSE_API_URL}project`,
        {
            params: {
                find: JSON.stringify({ _id: projectId }),
                limit: 1,
                populate: 'stats.apps.app',
            },
        }
    );
    return res.data.projects?.[0] ?? null;
};

export const projectQueries = {
    all: () => ['projects'],
    list: {
        root: () => [...projectQueries.all(), 'lists'],
        paginated: () => [...projectQueries.list.root(), 'paginated'],
        /** Public project search via `/project/query`. Pagination/sort/side-filters are client-side. */
        publicProjectsQuery: (search: string, userSub: string | undefined) => {
            const trimmedSearch = search.trim();

            return queryOptions({
                queryKey: [...projectQueries.list.root(), 'query', userSub ?? 'anonymous', trimmedSearch],
                queryFn: async () => {
                    const res = await axiosInstance.get<IProject[]>(
                        `${import.meta.env.VITE_WAREHOUSE_API_URL}project/query`,
                        {
                            params: {
                                ...(trimmedSearch ? { q: trimmedSearch } : {}),
                                select: 'avatar access listed agreements noPublicResource create_date update_date group_id user_id admins members guests stats',
                            },
                        }
                    );
                    return res.data ? res.data.filter((x) => x.access === 'public') : [];
                },
                placeholderData: keepPreviousData,
            });
        },
        /** Bucketed membership list for selectors/hub. Prefer `userProjectsPaginated` for My Projects. */
        userProjects: (userSub: string | undefined) => {
            const sub = userSub ?? '';

            return queryOptions({
                queryKey: [...projectQueries.list.root(), 'myprojects', sub],
                queryFn: async () => {
                    const res = await axiosInstance.get<{ count: number; projects: IProject[] }>(
                        `${import.meta.env.VITE_WAREHOUSE_API_URL}project`,
                        {
                            params: {
                                find: JSON.stringify(buildUserProjectsFind(sub, UNFILTERED_USER_PROJECTS_FIND)),
                                limit: 0,
                            },
                        }
                    );
                    return res.data.projects ?? [];
                },
                select: (data) => {
                    const sortByLastUpdated = (a: IProject, b: IProject) => {
                        const aDate = new Date(a.update_date || a.create_date || '').valueOf();
                        const bDate = new Date(b.update_date || b.create_date || '').valueOf();
                        return bDate - aDate;
                    };
                    const iOwnProjects = data.filter((x) => x.user_id === sub).sort(sortByLastUpdated);
                    const adminProjects = data
                        .filter((x) => x.admins.includes(sub) && x.user_id !== sub)
                        .sort(sortByLastUpdated);
                    const memberProjects = data
                        .filter((x) => x.members.includes(sub) && x.user_id !== sub && !x.admins.includes(sub))
                        .sort(sortByLastUpdated);
                    const guestProjects = data
                        .filter(
                            (x) =>
                                x.guests.includes(sub) &&
                                x.user_id !== sub &&
                                !x.admins.includes(sub) &&
                                !x.members.includes(sub)
                        )
                        .sort(sortByLastUpdated);

                    return {
                        iOwn: iOwnProjects,
                        adminOf: adminProjects,
                        memberOf: memberProjects,
                        guestOf: guestProjects,
                    };
                },
                enabled: !!sub,
            });
        },
        /** User subs on every project the user belongs to. Independent of the My Projects filters. */
        referencedUserProjects: (userSub: string | undefined) => {
            const sub = userSub ?? '';

            return queryOptions({
                queryKey: [...projectQueries.list.root(), 'referenced-users', sub],
                queryFn: async () => {
                    const res = await axiosInstance.get<{
                        projects: Pick<IProject, 'user_id' | 'admins' | 'members' | 'guests'>[];
                    }>(`${import.meta.env.VITE_WAREHOUSE_API_URL}project`, {
                        params: {
                            find: JSON.stringify(buildUserProjectsFind(sub, UNFILTERED_USER_PROJECTS_FIND)),
                            select: 'user_id admins members guests',
                            limit: 0,
                        },
                    });
                    return res.data.projects ?? [];
                },
                enabled: !!sub,
            });
        },
        /** App and datatype stats for projects matching the list filters, ignoring pagination and those two filters. */
        referencedProjectStats: (userSub: string | undefined, params: UserProjectsListParams) => {
            const sub = userSub ?? '';
            const find = buildUserProjectsFind(sub, { ...params, appIds: [], datatypeIds: [] });

            return queryOptions({
                queryKey: [...projectQueries.list.root(), 'referenced-stats', sub, find],
                queryFn: async () => {
                    const res = await axiosInstance.get<{ projects: IProjectReferencedStats[] }>(
                        `${import.meta.env.VITE_WAREHOUSE_API_URL}project`,
                        {
                            params: {
                                find: JSON.stringify(find),
                                select: 'stats.apps.app stats.datasets.datatypes_detail.type',
                                limit: 0,
                            },
                        }
                    );
                    return res.data.projects ?? [];
                },
                placeholderData: keepPreviousData,
                enabled: !!sub,
            });
        },
        userProjectsPaginated: (userSub: string | undefined, params: UserProjectsListParams) => {
            const sub = userSub ?? '';

            return queryOptions({
                queryKey: [...projectQueries.list.paginated(), sub, params],
                queryFn: async () => {
                    const res = await axiosInstance.get<{ count: number; projects: IProject[] }>(
                        `${import.meta.env.VITE_WAREHOUSE_API_URL}project`,
                        {
                            params: {
                                find: JSON.stringify(buildUserProjectsFind(sub, params)),
                                sort: buildUserProjectsSort(params.sortBy, params.sortDirection),
                                skip: params.skip,
                                limit: params.limit,
                            },
                        }
                    );

                    return {
                        projects: res.data.projects ?? [],
                        count: res.data.count ?? 0,
                    };
                },
                placeholderData: keepPreviousData,
                enabled: !!sub,
            });
        },
    },
    details: () => [...projectQueries.all(), 'details'],
    detail: (projectId: string | undefined) => {
        return queryOptions({
            queryKey: [...projectQueries.details(), projectId],
            queryFn: () => getProjectByIdHelper(projectId),
            enabled: !!projectId,
            refetchOnMount: false,
        });
    },
    byIds: {
        root: () => [...projectQueries.all(), 'byIds'],
        ids: (ids: string[]) =>
            queryOptions({
                queryKey: [...projectQueries.byIds.root(), ...ids],
                queryFn: async () => {
                    const res = await axiosInstance.get<{ count: number; projects: IProject[] }>(
                        `${import.meta.env.VITE_WAREHOUSE_API_URL}project`,
                        {
                            params: {
                                find: JSON.stringify({ _id: { $in: ids } }),
                            },
                        }
                    );
                    return res.data.projects ?? [];
                },
                refetchOnMount: false,
                enabled: ids.length > 0,
            }),
    },
    /** Projects filed under an organization (warehouse answers 401 to people outside it). */
    byOrganization: (organizationId: string | undefined) =>
        queryOptions({
            queryKey: [...projectQueries.all(), 'byOrganization', organizationId ?? ''],
            queryFn: async ({ signal }) => {
                const res = await axiosInstance.get<{ count: number; projects: IProject[] }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}project/organization/${encodeURIComponent(organizationId ?? '')}`,
                    { signal, params: { select: 'name desc group_id private admins members guests access user_id' } }
                );
                return res.data.projects ?? [];
            },
            enabled: !!organizationId,
            retry: retryUnlessRefused,
        }),
    byGroupIds: {
        root: () => [...projectQueries.all(), 'byGroupIds'],
        ids: (groupIds: number[]) =>
            queryOptions({
                queryKey: [...projectQueries.byGroupIds.root(), ...groupIds],
                queryFn: async () => {
                    const res = await axiosInstance.get<{
                        count: number;
                        projects: IProjectLite[];
                    }>(`${import.meta.env.VITE_WAREHOUSE_API_URL}project`, {
                        params: {
                            find: JSON.stringify({ group_id: { $in: groupIds }, removed: false }),
                            select: 'name group_id _id access',
                            limit: 0,
                        },
                    });
                    return res.data.projects ?? [];
                },
                enabled: groupIds.length > 0,
                refetchOnMount: false,
            }),
    },
};
