import axiosInstance from '@/axios.config';
import { IQueryFilters, toAPIRequestParams } from '@/utils/common';
import { EBrainlifeServiceName, ETaskStatus, ITask } from '@/models/Instance.model';
import { queryOptions } from '@tanstack/react-query';

/**
 * Amaretti defaults omitted/`0` limit to 100. Use this when we need a full match set
 * (e.g. one instance's tasks, or instance-id lookup for filters).
 */
export const AMARETTI_UNBOUNDED_LIMIT = 40000;

export const PRIMARY_SERVICES_ONLY_QUERY_FILTER = {
    $nin: [
        EBrainlifeServiceName.BRAINLIFEAPPSTAGE,
        EBrainlifeServiceName.BRAINLIFEAPPSTAGEREFERENCE,
        EBrainlifeServiceName.BRAINLIFEAPPARCHIVE,
        EBrainlifeServiceName.BRAINLIFEAPPARCHIVESECONDARY,
    ],
    $not: { $regex: `^${EBrainlifeServiceName.STARTSWITHVALIDATORSTR}` },
};

/** Fields the dashboard reads from a task (history query below selects only these). */
export type TaskHistoryItem = Pick<
    ITask,
    '_id' | 'status' | 'service' | 'resource_id' | '_group_id' | 'start_date' | 'finish_date' | 'fail_date'
>;

export type ProcessingSummaryStatusTask = Pick<ITask, '_id' | 'status' | 'service'> & {
    config?: Pick<NonNullable<ITask['config']>, '_app'>;
};

export const taskQueries = {
    all: () => ['tasks'],
    filters: () => [...taskQueries.all(), 'filters'],
    filter: <TTask extends ITask = ITask>(filters: IQueryFilters, enabled?: boolean) => {
        return queryOptions({
            // No matter the order of the properties in the filters object, the query key will be the same
            // as the query keys are hashed deterministically
            // https://tanstack.com/query/v4/docs/framework/react/guides/query-keys
            queryKey: [...taskQueries.filters(), filters],
            queryFn: async (): Promise<TTask[]> => {
                const res = await axiosInstance.get<{ tasks: TTask[] }>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}task`,
                    {
                        params: toAPIRequestParams(filters),
                    }
                );
                return res?.data?.tasks ?? [];
            },
            enabled: enabled ?? true,
        });
    },
    byIds: (taskIds: string[]) =>
        queryOptions({
            queryKey: [...taskQueries.all(), 'byIds', taskIds],
            queryFn: async () => {
                const res = await axiosInstance.get<{ tasks: ITask[] }>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}task`,
                    {
                        params: toAPIRequestParams({
                            find: { _id: { $in: taskIds } },
                            limit: AMARETTI_UNBOUNDED_LIMIT,
                        }),
                    }
                );
                return res?.data?.tasks ?? [];
            },
            enabled: taskIds.length > 0,
        }),
    byInstanceId: {
        root: () => [...taskQueries.all(), 'byInstanceId'],
        stagingTasks: (instanceId: string | undefined) =>
            queryOptions({
                queryKey: [...taskQueries.byInstanceId.root(), 'stagingTasks', instanceId],
                queryFn: async () => {
                    const res = await axiosInstance.get<{ tasks: ITask[] }>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}task`,
                        {
                            params: {
                                ...toAPIRequestParams({
                                    find: {
                                        instance_id: instanceId,
                                        status: { $ne: ETaskStatus.REMOVED },
                                        service: {
                                            $in: [
                                                EBrainlifeServiceName.BRAINLIFEAPPSTAGE,
                                                EBrainlifeServiceName.BRAINLIFEAPPSTAGEREFERENCE,
                                            ],
                                        },
                                    },
                                    sort: 'create_date',
                                    limit: AMARETTI_UNBOUNDED_LIMIT,
                                }),
                                populate: 'resource',
                            },
                        }
                    );
                    return res?.data?.tasks ?? [];
                },
                enabled: !!instanceId,
            }),
        /** All live (non-removed) tasks for a single instance, including staging / validators / archives. */
        liveTasks: (instanceId: string | undefined) =>
            queryOptions({
                queryKey: [...taskQueries.byInstanceId.root(), 'liveTasks', instanceId],
                queryFn: async () => {
                    const res = await axiosInstance.get<{ tasks: ITask[] }>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}task`,
                        {
                            params: {
                                ...toAPIRequestParams({
                                    find: {
                                        instance_id: instanceId,
                                        status: { $nin: [ETaskStatus.REMOVED, ETaskStatus.REMOVE_REQUESTED] },
                                    },
                                    sort: 'create_date',
                                    limit: AMARETTI_UNBOUNDED_LIMIT,
                                }),
                                populate: 'resource',
                            },
                        }
                    );
                    return res?.data?.tasks ?? [];
                },
                enabled: !!instanceId,
                refetchInterval: 30000,
            }),
    },
    project: {
        root: () => [...taskQueries.all(), 'project'],
        /** Primary app tasks for a group in failed/finished/running, projected for the processing summary. */
        summaryStatuses: (groupId: number | undefined) =>
            queryOptions({
                queryKey: [...taskQueries.project.root(), 'summaryStatuses', groupId],
                queryFn: async (): Promise<ProcessingSummaryStatusTask[]> => {
                    const res = await axiosInstance.get<{ tasks: ProcessingSummaryStatusTask[] }>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}task`,
                        {
                            params: {
                                ...toAPIRequestParams({
                                    find: {
                                        _group_id: groupId,
                                        status: {
                                            $in: [ETaskStatus.FAILED, ETaskStatus.FINISHED, ETaskStatus.RUNNING],
                                        },
                                        service: { ...PRIMARY_SERVICES_ONLY_QUERY_FILTER },
                                    },
                                    sort: '-update_date',
                                    limit: AMARETTI_UNBOUNDED_LIMIT,
                                }),
                                select: '_id status service config._app',
                            },
                        }
                    );
                    return res.data.tasks ?? [];
                },
                enabled: groupId != null,
            }),
        groupAnalysis: (groupId: number | undefined, instanceId: string | undefined) =>
            queryOptions({
                queryKey: [...taskQueries.project.root(), 'groupAnalysis', groupId, instanceId],
                queryFn: async (): Promise<ITask[]> => {
                    const res = await axiosInstance.get<{ tasks: ITask[] }>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}task`,
                        {
                            params: toAPIRequestParams({
                                find: {
                                    status: { $ne: ETaskStatus.REMOVED },
                                    _group_id: groupId,
                                    instance_id: instanceId,
                                    service: EBrainlifeServiceName.BRAINLIFEGALAUNCHER,
                                },
                            }),
                        }
                    );
                    return res?.data?.tasks ?? [];
                },
                enabled: groupId != null && !!instanceId,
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
    /**
     * Primary (non stage/archive/validator) tasks in the given project groups that finished or failed since
     * `since`, plus those still requested or running. Capped at AMARETTI_UNBOUNDED_LIMIT.
     */
    history: (groupIds: number[], since: string) =>
        queryOptions({
            queryKey: [...taskQueries.all(), 'history', [...groupIds].sort((a, b) => a - b), since],
            queryFn: async (): Promise<TaskHistoryItem[]> => {
                const res = await axiosInstance.get<{ tasks: TaskHistoryItem[] }>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}task`,
                    {
                        params: {
                            // status + _group_id first so amaretti can use its {status, _group_id} index
                            find: JSON.stringify({
                                status: {
                                    $in: [
                                        ETaskStatus.FINISHED,
                                        ETaskStatus.FAILED,
                                        ETaskStatus.REQUESTED,
                                        ETaskStatus.RUNNING,
                                    ],
                                },
                                _group_id: { $in: groupIds },
                                $or: [
                                    { finish_date: { $gte: since } },
                                    { fail_date: { $gte: since } },
                                    { status: { $in: [ETaskStatus.REQUESTED, ETaskStatus.RUNNING] } },
                                ],
                                service: PRIMARY_SERVICES_ONLY_QUERY_FILTER,
                            }),
                            select: 'status service resource_id _group_id start_date finish_date fail_date',
                            limit: AMARETTI_UNBOUNDED_LIMIT,
                        },
                    }
                );
                return res?.data?.tasks ?? [];
            },
            enabled: groupIds.length > 0,
            staleTime: 5 * 60 * 1000,
        }),
};
