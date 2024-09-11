import axiosInstance from '@/axios.config';
import { IInstanceAndTasks } from '@/features/ProjectWorkflowPlayground/hooks/useGetInstanceAndTasksFromId';
import { IInstance, ITask } from '@/models/Instance.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { createAppRuleIdentifier } from '../components/PipelineFlowchart.helpers';

function useGetInstancesAndTasksFromGroupId(groupId?: number) {
    return useQuery<IInstanceAndTasks[], AxiosError, IInstanceAndTasks[], [string, string, number | undefined]>({
        queryKey: ['instances', 'tasks', groupId],
        queryFn: async () => {
            try {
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

                const instanceTasks: IInstanceAndTasks[] = [];
                for (const instance of allInstances.data.instances) {
                    if (instance.config?.rule_subject === undefined) continue;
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
        },
        enabled: !!groupId,
    });
}

export default useGetInstancesAndTasksFromGroupId;
