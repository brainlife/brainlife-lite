import axiosInstance from '@/app/axios.config';
import axios from 'axios';
import { IQueryFilters, toAPIRequestParams } from '@/lib/apiRequestParams';
import { ETaskStatus } from './Task.model';
import { EBrainlifeServiceName, ITask } from '@/domains/instance/Instance.model';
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
    | '_id'
    | 'status'
    | 'service'
    | 'service_branch'
    | 'resource_id'
    | '_group_id'
    | 'start_date'
    | 'finish_date'
    | 'fail_date'
>;

/** Finished / failed runs of one project group in one month, precomputed weekly by amaretti (GET /task/monthly). */
export interface GroupMonthlyRunsRow {
    group_id: number;
    month: string; // YYYY-MM (UTC, by end date)
    finished: number;
    failed: number;
}

export interface GroupMonthlyRuns {
    computed_date: string | null; // runs that ended after this are not in `rows`
    rows: GroupMonthlyRunsRow[];
}

export type ProcessingSummaryStatusTask = Pick<ITask, '_id' | 'status' | 'service'> & {
    config?: Pick<NonNullable<ITask['config']>, '_app'>;
};

export type WorkerPreflight = {
    totalBytes: number;
    downloadBytes: number;
    mountedBytes: number;
    cachedBytes: number;
    availableMemoryBytes: number;
    diskAvailableBytes: number;
    warnings: string[];
    state: 'preparing' | 'ready';
    completedFiles?: number;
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
                            select: 'status service service_branch resource_id _group_id start_date finish_date fail_date',
                            limit: AMARETTI_UNBOUNDED_LIMIT,
                        },
                    }
                );
                return res?.data?.tasks ?? [];
            },
            enabled: groupIds.length > 0,
            staleTime: 5 * 60 * 1000,
        }),
    /** Weekly precomputed runs per month for the given project groups; null where amaretti doesn't serve them yet. */
    monthly: (groupIds: number[]) =>
        queryOptions({
            queryKey: [...taskQueries.all(), 'monthly', [...groupIds].sort((a, b) => a - b)],
            queryFn: async (): Promise<GroupMonthlyRuns | null> => {
                try {
                    const res = await axiosInstance.get<GroupMonthlyRuns>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}task/monthly`,
                        { params: { group_ids: groupIds.join(',') } }
                    );
                    return res.data;
                } catch (error) {
                    if (axios.isAxiosError(error) && error.response?.status === 404) return null;
                    throw error;
                }
            },
            enabled: groupIds.length > 0,
            staleTime: 60 * 60 * 1000,
            retry: false,
        }),
    /** The viewer worker's preparation report; `null` until the worker has written it. */
    viewerPreflight: (taskId: string) =>
        queryOptions({
            queryKey: ['mrview-preflight', taskId],
            queryFn: async ({ signal }): Promise<WorkerPreflight | null> => {
                try {
                    return (
                        await axiosInstance.get<WorkerPreflight>(
                            `${import.meta.env.VITE_AMARETTI_API_URL}task/download/${encodeURIComponent(taskId)}/mrview-preflight.json`,
                            { signal }
                        )
                    ).data;
                } catch (reason) {
                    if (
                        axios.isAxiosError(reason) &&
                        ([404, 409, 503].includes(reason.response?.status || 0) ||
                            (reason.response?.status === 500 &&
                                /ENOENT|no such file/i.test(JSON.stringify(reason.response.data))))
                    )
                        return null;
                    throw reason;
                }
            },
            enabled: !!taskId,
        }),
};
