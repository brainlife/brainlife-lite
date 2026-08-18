import axiosInstance from '@/axios.config';
import { EBrainlifeServiceName, ETaskStatus, ITask } from '@/models/Instance.model';
import { queryOptions } from '@tanstack/react-query';

export interface IQueryFilters {
    find?: Record<string, any>;
    sort?: string;
    limit?: number;
    skip?: number;
    select?: string;
    populate?: string;
}

/**
 * Amaretti defaults omitted/`0` limit to 100. Use this when we need a full match set
 * (e.g. one instance's tasks, or instance-id lookup for filters).
 */
export const AMARETTI_UNBOUNDED_LIMIT = 10000;

export const PRIMARY_SERVICES_ONLY_QUERY_FILTER = {
    $nin: [
        EBrainlifeServiceName.BRAINLIFEAPPSTAGE,
        EBrainlifeServiceName.BRAINLIFEAPPARCHIVE,
        EBrainlifeServiceName.BRAINLIFEAPPARCHIVESECONDARY,
    ],
    $not: { $regex: `^${EBrainlifeServiceName.STARTSWITHVALIDATORSTR}` },
};

export function toAmarettiListParams(filters: IQueryFilters) {
    return {
        ...(filters.find != null ? { find: JSON.stringify(filters.find) } : {}),
        ...(filters.sort != null ? { sort: filters.sort } : {}),
        ...(filters.limit != null ? { limit: filters.limit } : {}),
        ...(filters.skip != null ? { skip: filters.skip } : {}),
        ...(filters.select != null ? { select: filters.select } : {}),
        ...(filters.populate != null ? { populate: filters.populate } : {}),
    };
}

export const taskQueries = {
    all: () => ['tasks'],
    filters: () => [...taskQueries.all(), 'filters'],
    filter: (filters: IQueryFilters, enabled?: boolean) => {
        return queryOptions({
            // No matter the order of the properties in the filters object, the query key will be the same
            // as the query keys are hashed deterministically
            // https://tanstack.com/query/v4/docs/framework/react/guides/query-keys
            queryKey: [...taskQueries.filters(), filters],
            queryFn: async () => {
                const res = await axiosInstance.get<{ tasks: ITask[] }>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}task`,
                    {
                        params: toAmarettiListParams(filters),
                    }
                );
                return res?.data?.tasks ?? [];
            },
            enabled: enabled ?? true,
        });
    },
    byInstanceId: {
        root: () => [...taskQueries.all(), 'byInstanceId'],
        /** Primary app tasks for a single instance (excludes stage/archive/validator services). */
        appTasks: (instanceId: string | undefined) =>
            queryOptions({
                queryKey: [...taskQueries.byInstanceId.root(), 'appTasks', instanceId],
                queryFn: async () => {
                    const res = await axiosInstance.get<{ tasks: ITask[] }>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}task`,
                        {
                            params: toAmarettiListParams({
                                find: {
                                    instance_id: instanceId,
                                    status: { $ne: ETaskStatus.REMOVED },
                                    service: {
                                        ...PRIMARY_SERVICES_ONLY_QUERY_FILTER,
                                    },
                                },
                                populate: 'resource',
                                sort: 'create_date',
                                limit: AMARETTI_UNBOUNDED_LIMIT,
                            }),
                        }
                    );
                    return res?.data?.tasks ?? [];
                },
                enabled: !!instanceId,
            }),
        /** All non-removed tasks for a single instance. Prefer appTasks unless secondaries are needed (playground). */
        allTasks: (instanceId: string | undefined) =>
            queryOptions({
                queryKey: [...taskQueries.byInstanceId.root(), 'allTasks', instanceId],
                queryFn: async () => {
                    const res = await axiosInstance.get<{ tasks: ITask[] }>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}task`,
                        {
                            params: toAmarettiListParams({
                                find: {
                                    instance_id: instanceId,
                                    status: { $ne: ETaskStatus.REMOVED },
                                },
                                populate: 'resource',
                                sort: 'create_date',
                                limit: AMARETTI_UNBOUNDED_LIMIT,
                            }),
                        }
                    );
                    return res?.data?.tasks ?? [];
                },
                enabled: !!instanceId,
                refetchInterval: 30000,
            }),
    },
    list: {
        root: () => [...taskQueries.all(), 'list'],
        secondaryForAppTask: (instanceId: string | undefined, appTaskId: string | undefined) => {
            return queryOptions({
                queryKey: [...taskQueries.list.root(), 'secondary', instanceId, appTaskId],
                queryFn: async () => {
                    const res = await axiosInstance.get<{ tasks: ITask[] }>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}task`,
                        {
                            params: {
                                find: JSON.stringify({
                                    instance_id: instanceId,
                                    $or: [
                                        { follow_task_id: appTaskId }, // get validators
                                        { 'deps_config.task': appTaskId }, // get archive tasks
                                    ],
                                }),
                            },
                        }
                    );
                    return res?.data?.tasks ?? [];
                },
            });
        },
    },
    details: () => [...taskQueries.all(), 'detail'],
    detail: (taskId: string | undefined) =>
        queryOptions({
            queryKey: [...taskQueries.details(), taskId],
            queryFn: async () => {
                const res = await axiosInstance.get<ITask>(`${import.meta.env.VITE_AMARETTI_API_URL}task/${taskId}`);
                return res?.data ?? null;
            },
            enabled: !!taskId,
        }),
    recentByService: (service: string | undefined) =>
        queryOptions({
            queryKey: [...taskQueries.all(), 'recent', service],
            queryFn: async () => {
                const res = await axiosInstance.get<ITask[]>(`${import.meta.env.VITE_AMARETTI_API_URL}task/recent`, {
                    params: { service },
                });
                return res.data ?? [];
            },
            enabled: !!service,
        }),
};
