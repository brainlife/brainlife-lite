import axiosInstance from '@/axios.config';
import { ITask } from '@/models/Instance.model';
import { queryOptions } from '@tanstack/react-query';

export interface IQueryFilters {
    find?: Record<string, any>;
    sort?: string;
    limit?: number;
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
                        params: {
                            find: JSON.stringify(filters.find),
                            sort: filters.sort,
                            limit: filters.limit,
                        },
                    }
                );
                return res?.data?.tasks ?? [];
            },
            enabled: enabled ?? true,
        });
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
