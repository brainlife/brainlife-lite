import axiosInstance from '@/axios.config';
import { EBrainlifeServiceName, ETaskStatus, IInstance, ITask } from '@/models/Instance.model';
import { useQuery } from '@tanstack/react-query';

async function getInstancesAndAppTasksHelper(groupId: number | undefined) {
    if (groupId === undefined) return Promise.reject();
    try {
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

        const appTasks = await axiosInstance.get<{ tasks: ITask[] }>(`${import.meta.env.VITE_AMARETTI_API_URL}task`, {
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
        });

        return {
            pipeline: groupInstances.data.instances
                .filter((instance) => instance.config?.rule_subject !== undefined)
                .map((instance) => {
                    return {
                        instance,
                        tasks: appTasks.data.tasks.filter((task) => task.instance_id === instance._id),
                    };
                }),
            playground: groupInstances.data.instances
                .filter((instance) => instance.config?.rule_subject === undefined)
                .map((instance) => {
                    return {
                        instance,
                        tasks: appTasks.data.tasks.filter((task) => task.instance_id === instance._id),
                    };
                }),
        };
    } catch (e) {
        console.error(e);
        return Promise.reject();
    }
}

function useGetInstancesAndAppTasksFromGroupId(groupId: number | undefined) {
    return useQuery({
        queryKey: ['group', groupId, 'instances', 'appTasks'],
        queryFn: () => getInstancesAndAppTasksHelper(groupId),
        enabled: groupId !== undefined,
    });
}

export default useGetInstancesAndAppTasksFromGroupId;
