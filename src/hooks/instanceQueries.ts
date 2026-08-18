import axiosInstance from '@/axios.config';
import { IInstance } from '@/models/Instance.model';
import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { IQueryFilters, toAmarettiListParams } from './taskQueries';

const SERVICES_TO_EXCLUDE = ['ga-launchers', 'brainlife.download'];

export type ProjectInstancesPageParams = {
    skip: number;
    limit: number;
    sort?: string;
    find?: Record<string, unknown>;
};

export function buildProjectInstancesFind(groupId: number) {
    return {
        group_id: groupId,
        'config.brainlife': true,
        status: { $ne: 'removed' },
        'config.removing': { $exists: false },
    };
}

export const instanceQueries = {
    all: () => ['instances'],
    filters: () => [...instanceQueries.all(), 'filters'],
    filter: (filters: IQueryFilters, enabled?: boolean) =>
        queryOptions({
            queryKey: [...instanceQueries.filters(), filters],
            queryFn: async () => {
                const res = await axiosInstance.get<{ instances: IInstance[] }>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}instance`,
                    {
                        params: toAmarettiListParams(filters),
                    }
                );
                return res.data.instances ?? [];
            },
            enabled: enabled ?? true,
        }),
    details: () => [...instanceQueries.all(), 'details'],
    detail: (filters: IQueryFilters) =>
        queryOptions({
            queryKey: [...instanceQueries.details(), filters],
            queryFn: async () => {
                const res = await axiosInstance.get<{ instances: IInstance[] }>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}instance`,
                    {
                        params: toAmarettiListParams({
                            ...filters,
                            limit: 1,
                        }),
                    }
                );
                return res.data.instances?.[0] ?? null;
            },
        }),
    byId: (instanceId: string | undefined) =>
        queryOptions({
            queryKey: [...instanceQueries.details(), 'byId', instanceId],
            queryFn: async () => {
                const res = await axiosInstance.get<{ instances: IInstance[] }>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}instance`,
                    {
                        params: toAmarettiListParams({
                            find: { _id: instanceId },
                            limit: 1,
                        }),
                    }
                );
                return res.data.instances?.[0] ?? null;
            },
            enabled: !!instanceId,
        }),
    project: {
        root: () => [...instanceQueries.all(), 'project'],
        /** Active instances for a group that are not pipeline/rule-driven (no `config.rule_subject`). */
        customInstances: (groupId: number | undefined) =>
            queryOptions({
                queryKey: [...instanceQueries.project.root(), groupId, 'customInstances'],
                queryFn: async () => {
                    const res = await axiosInstance.get<{ instances: IInstance[] }>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}instance`,
                        {
                            params: {
                                find: JSON.stringify({
                                    ...buildProjectInstancesFind(groupId as number),
                                    'config.rule_subject': { $exists: false },
                                    name: { $nin: SERVICES_TO_EXCLUDE }, // analysis notebooks
                                }),
                                limit: 0,
                            },
                        }
                    );
                    return res.data.instances ?? [];
                },
                enabled: groupId != null,
            }),
        paginated: (groupId: number | undefined, params: ProjectInstancesPageParams) =>
            queryOptions({
                queryKey: [...instanceQueries.project.root(), 'paginated', groupId, params],
                queryFn: async () => {
                    const res = await axiosInstance.get<{ instances: IInstance[] }>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}instance`,
                        {
                            params: toAmarettiListParams({
                                find: {
                                    ...buildProjectInstancesFind(groupId as number),
                                    ...params.find,
                                },
                                skip: params.skip,
                                limit: params.limit,
                                sort: params.sort,
                            }),
                        }
                    );
                    return { instances: res.data.instances ?? [] };
                },
                placeholderData: keepPreviousData,
                enabled: groupId != null,
            }),
        /** Lightweight check for whether the project has at least one instance. */
        hasOne: (groupId: number | undefined) =>
            queryOptions({
                queryKey: [...instanceQueries.project.root(), 'hasOne', groupId],
                queryFn: async () => {
                    const res = await axiosInstance.get<{ instances: IInstance[] }>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}instance`,
                        {
                            params: {
                                find: JSON.stringify(buildProjectInstancesFind(groupId as number)),
                                select: '_id',
                                limit: 1,
                            },
                        }
                    );

                    return (res.data.instances?.length ?? 0) > 0;
                },
                refetchOnWindowFocus: false,
                enabled: groupId != null,
            }),
    },
};
