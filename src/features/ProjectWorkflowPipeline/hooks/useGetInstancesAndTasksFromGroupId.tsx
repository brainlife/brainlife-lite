import axiosInstance from '@/axios.config';
import { IInstance, ITask } from '@/models/Instance.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { createAppRuleIdentifier } from '../components/PipelineFlowchart.helpers';
import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';

export interface IInstanceAndTasks {
    instance: IInstance;
    tasks: IFlowchartTask[];
}

export const getInstancesAndTasksFromGroupIdHelper = async (groupId: number, filterBy: 'playground' | 'pipeline') => {
    try {
        const allInstances = await axiosInstance.get<{ instances: IInstance[] }>(
            `${import.meta.env.VITE_AMARETTI_API_URL}instance`,
            {
                params: {
                    find: JSON.stringify({
                        'config.brainlife': true,
                        // status: { $ne: 'removed' },
                        group_id: groupId,
                        'config.removing': { $exists: false },
                    }),
                },
            }
        );

        const filteredInstances = allInstances.data.instances.filter((instance) => {
            if (filterBy === 'playground') {
                return instance.config?.rule_subject === undefined;
            } else if (filterBy === 'pipeline') {
                return instance.config?.rule_subject !== undefined;
            }
        });

        const instanceTasks: IInstanceAndTasks[] = [];
        for (const instance of filteredInstances) {
            const tasksRes = await axiosInstance.get<{ tasks: ITask[] }>(
                `${import.meta.env.VITE_AMARETTI_API_URL}task`,
                {
                    params: {
                        find: JSON.stringify({ instance_id: instance._id }),
                        sort: 'create_date',
                        limit: 1000,
                    },
                }
            );
            instanceTasks.push({
                instance,
                tasks: tasksRes.data.tasks.map((t) => ({
                    ...t,
                    appRuleIdentifier: createAppRuleIdentifier(t.config?._app as string, t.config),
                })),
            });
        }

        return instanceTasks;
    } catch (e) {
        console.error(e);
        return Promise.resolve([]);
    }
};

function useGetInstancesAndTasksFromGroupId(groupId: number | undefined, filterBy: 'playground' | 'pipeline') {
    return useQuery<IInstanceAndTasks[], AxiosError, IInstanceAndTasks[], [string, string, number | undefined]>({
        queryKey: ['instances', 'tasks', groupId],
        queryFn: async () => {
            if (!groupId) throw new Error('No group id');
            return getInstancesAndTasksFromGroupIdHelper(groupId, filterBy);
        },
        enabled: !!groupId,
    });
}

export default useGetInstancesAndTasksFromGroupId;
