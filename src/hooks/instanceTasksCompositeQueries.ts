import axiosInstance from '@/axios.config';
import { EBrainlifeServiceName, ETaskStatus, IInstance, ITask } from '@/models/Instance.model';
import { queryOptions } from '@tanstack/react-query';

export interface IInstanceAndTasks {
    instance: IInstance;
    tasks: ITask[];
}

export const getInstanceAndAppTasksHelper = async (instanceId: string | undefined): Promise<IInstanceAndTasks> => {
    const instance = await axiosInstance.get<{ instances: IInstance[] }>(
        `${import.meta.env.VITE_AMARETTI_API_URL}instance`,
        {
            params: {
                find: JSON.stringify({
                    _id: instanceId,
                }),
            },
        }
    );

    const appTasks = await axiosInstance.get<{ tasks: ITask[] }>(`${import.meta.env.VITE_AMARETTI_API_URL}task`, {
        params: {
            find: JSON.stringify({
                instance_id: instanceId,
                status: { $ne: ETaskStatus.REMOVED },
                service: {
                    $nin: [
                        EBrainlifeServiceName.BRAINLIFEAPPSTAGE,
                        EBrainlifeServiceName.BRAINLIFEAPPARCHIVE,
                        EBrainlifeServiceName.BRAINLIFEAPPARCHIVESECONDARY,
                    ],
                    $not: { $regex: `^${EBrainlifeServiceName.STARTSWITHVALIDATORSTR}` },
                },
            }),
            populate: 'resource',
            sort: 'create_date',
            // limit: 1000, we should not need this limit anymore as we are only retrieving appTasks
        },
    });

    return {
        instance: instance.data.instances[0],
        tasks: appTasks.data.tasks,
    };
};

export const instanceTasksCompositeQueries = {
    all: () => ['instanceTasksComposite'],
    group: {
        root: () => [...instanceTasksCompositeQueries.all(), 'byGroupId'],
        id: (groupId: number | undefined) =>
            queryOptions({
                queryKey: [...instanceTasksCompositeQueries.group.root(), groupId],
                queryFn: async () => {
                    const groupInstances = await axiosInstance.get<{ instances: IInstance[] }>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}instance`,
                        {
                            params: {
                                find: JSON.stringify({
                                    'config.brainlife': true,
                                    status: { $ne: 'removed' },
                                    group_id: groupId,
                                    'config.removing': { $exists: false },
                                }),
                            },
                        }
                    );

                    const appTasks = await axiosInstance.get<{ tasks: ITask[] }>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}task`,
                        {
                            params: {
                                find: JSON.stringify({
                                    instance_id: { $in: groupInstances.data.instances.map((i) => i._id) },
                                    status: { $ne: ETaskStatus.REMOVED },
                                    service: {
                                        $nin: [
                                            EBrainlifeServiceName.BRAINLIFEAPPSTAGE,
                                            EBrainlifeServiceName.BRAINLIFEAPPARCHIVE,
                                            EBrainlifeServiceName.BRAINLIFEAPPARCHIVESECONDARY,
                                        ],
                                        $not: { $regex: `^${EBrainlifeServiceName.STARTSWITHVALIDATORSTR}` },
                                    },
                                }),
                                populate: 'resource',
                                sort: 'create_date',
                                // limit: 1000, we should not need this limit anymore as we are only retrieving appTasks
                            },
                        }
                    );

                    return groupInstances.data.instances.map((instance) => {
                        return {
                            instance,
                            tasks: appTasks.data.tasks.filter((task) => task.instance_id === instance._id),
                        };
                    });
                },
                refetchOnMount: false, // a lot of smaller components (like rows) are re-rendered, so we don't want to keep refetching
                refetchOnWindowFocus: true,
            }),
    },
    groupLegacy: {
        root: (groupId: number | undefined) => [...instanceTasksCompositeQueries.all(), 'byGroupIdsLegacy', groupId],
        filters: (groupId: number | undefined, filter: 'playground' | 'pipeline') =>
            queryOptions({
                queryKey: [...instanceTasksCompositeQueries.groupLegacy.root(groupId), 'filter', filter],
                queryFn: async () => {
                    const allInstances = await axiosInstance.get<{ instances: IInstance[] }>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}instance`,
                        {
                            params: {
                                find: JSON.stringify({
                                    'config.brainlife': true,
                                    status: { $ne: 'removed' },
                                    group_id: groupId,
                                    'config.removing': { $exists: false },
                                }),
                            },
                        }
                    );

                    const filteredInstances = allInstances.data.instances.filter((instance) => {
                        if (filter === 'playground') {
                            return instance.config?.rule_subject === undefined;
                        } else if (filter === 'pipeline') {
                            return instance.config?.rule_subject !== undefined;
                        }
                    });

                    const tasksRes = await axiosInstance.get<{ tasks: ITask[] }>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}task`,
                        {
                            params: {
                                find: JSON.stringify({
                                    instance_id: { $in: filteredInstances.map((i) => i._id) },
                                    status: { $ne: 'removed' },
                                }),
                                sort: 'create_date',
                                limit: 1000,
                            },
                        }
                    );

                    const instancesTasks = new Map<string, IInstanceAndTasks>();
                    tasksRes.data.tasks.forEach((task) => {
                        const instanceId = task.instance_id;
                        if (!instanceId) return;
                        const instanceTask = instancesTasks.get(instanceId);
                        if (instanceTask) {
                            instanceTask.tasks.push({ ...task });
                        } else {
                            instancesTasks.set(instanceId, {
                                instance: filteredInstances.find((i) => i._id === instanceId)!,
                                tasks: [{ ...task }],
                            });
                        }
                    });

                    return Array.from(instancesTasks).map(([, instanceTasks]) => instanceTasks);
                },
                refetchInterval: 30000,
            }),
    },
    instance: {
        root: () => [...instanceTasksCompositeQueries.all(), 'byInstanceId'],
        appTasks: (instanceId: string | undefined) =>
            queryOptions({
                queryKey: [...instanceTasksCompositeQueries.instance.root(), 'appTasks', instanceId],
                queryFn: async () => {
                    return getInstanceAndAppTasksHelper(instanceId);
                },
                enabled: !!instanceId,
            }),
        allTasks: (instanceId: string | undefined) =>
            queryOptions({
                queryKey: [...instanceTasksCompositeQueries.instance.root(), 'allTasks', instanceId],
                queryFn: async () => {
                    const instance = await axiosInstance.get<{ instances: IInstance[] }>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}instance`,
                        {
                            params: {
                                find: JSON.stringify({
                                    _id: instanceId,
                                }),
                            },
                        }
                    );

                    const appTasks = await axiosInstance.get<{ tasks: ITask[] }>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}task`,
                        {
                            params: {
                                find: JSON.stringify({
                                    instance_id: instanceId,
                                    status: { $ne: ETaskStatus.REMOVED },
                                }),
                                populate: 'resource',
                                sort: 'create_date',
                            },
                        }
                    );

                    return {
                        instance: instance.data.instances[0],
                        tasks: appTasks.data.tasks,
                    };
                },
                refetchInterval: 30000,
            }),
    },
};
