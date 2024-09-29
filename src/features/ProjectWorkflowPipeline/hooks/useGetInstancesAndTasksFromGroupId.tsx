import axiosInstance from '@/axios.config';
import { IInstance, ITask, ITaskConfig } from '@/models/Instance.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import { createAppRuleIdentifier } from '@/components/Flowchart/FlowchartPlayground.utils';

export interface IInstanceAndTasks {
    instance: IInstance;
    tasks: IFlowchartTask[];
}

export const modifyIncomingFreesurferConfig = (appId: string | undefined, config: ITaskConfig | undefined) => {
    // const updatedConfig = { ...(config || {}) };
    // if (appId === '62fa925519b13f0a0edd5c7c' || appId === '5fe1056057aacd480f2f8e48') {
    //     updatedConfig._outputs?.forEach((output) => {
    //         if (updatedConfig.thalamicnuclei) {
    //             output.datatype_tags = [...(output.datatype_tags || []), 'thalamic_nuclei'];
    //         }
    //         if (updatedConfig.hippocampal) {
    //             output.datatype_tags = [...(output.datatype_tags || []), 'hippocampal'];
    //         }
    //     });
    // }
    // return updatedConfig;
    return config;
};

export const getInstancesAndTasksFromGroupIdHelper = async (groupId: number, filterBy: 'playground' | 'pipeline') => {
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
                tasks: tasksRes.data.tasks.map((t) => {
                    return {
                        ...t,
                        appRuleIdentifier: createAppRuleIdentifier(t.config?._app as string, t.config),
                        config: modifyIncomingFreesurferConfig(t.config?._app as string, t.config),
                    };
                }),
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
