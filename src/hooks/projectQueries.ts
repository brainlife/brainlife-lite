import axiosInstance from '@/axios.config';
import { IProject } from '@/models/Project.model';
import { queryOptions } from '@tanstack/react-query';

export type IProjectLite = Pick<IProject, 'name' | 'group_id' | '_id' | 'access'>;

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
        public: (userSub: string | undefined) => {
            const sub = userSub ?? '';

            return queryOptions({
                queryKey: [...projectQueries.list.root(), 'public', sub],
                queryFn: async () => {
                    const res = await axiosInstance.get<{ count: number; projects: IProject[] }>(
                        `${import.meta.env.VITE_WAREHOUSE_API_URL}project`,
                        {
                            params: {
                                find: JSON.stringify({
                                    admins: { $nin: [sub] },
                                    members: { $nin: [sub] },
                                    guests: { $nin: [sub] },
                                    user_id: { $ne: sub },
                                    removed: false,
                                    access: 'public',
                                }),
                                limit: 0,
                            },
                        }
                    );
                    return res.data.projects;
                },
            });
        },
        userProjects: (userSub: string | undefined) => {
            const sub = userSub ?? '';

            return queryOptions({
                queryKey: [...projectQueries.list.root(), 'myprojects', sub],
                queryFn: async () => {
                    const res = await axiosInstance.get<{ count: number; projects: IProject[] }>(
                        `${import.meta.env.VITE_WAREHOUSE_API_URL}project`,
                        {
                            params: {
                                find: JSON.stringify({
                                    $or: [{ admins: sub }, { members: sub }, { guests: sub }],
                                    removed: false,
                                }),
                            },
                        }
                    );
                    return res.data.projects ?? [];
                },
                select: (data) => {
                    const ownedProjects = data
                        .filter((x) => x.admins.includes(sub))
                        .sort((a, b) => {
                            const aDate = new Date(a.update_date || a.create_date || '').valueOf();
                            const bDate = new Date(b.update_date || b.create_date || '').valueOf();
                            return bDate - aDate;
                        });
                    const memberProjects = data
                        .filter((x) => x.members.includes(sub))
                        .sort((a, b) => {
                            const aDate = new Date(a.update_date || a.create_date || '').valueOf();
                            const bDate = new Date(b.update_date || b.create_date || '').valueOf();
                            return bDate - aDate;
                        });
                    const guestProjects = data
                        .filter((x) => x.guests.includes(sub))
                        .sort((a, b) => {
                            const aDate = new Date(a.update_date || a.create_date || '').valueOf();
                            const bDate = new Date(b.update_date || b.create_date || '').valueOf();
                            return bDate - aDate;
                        });

                    return {
                        owns: ownedProjects,
                        memberOf: memberProjects,
                        guestOf: guestProjects,
                    };
                },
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
                enabled: ids.length > 0,
            }),
    },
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
            }),
    },
};
