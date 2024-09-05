import axiosInstance from '@/axios.config';
import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import { createAppRuleIdentifier } from '@/features/ProjectWorkflowPipeline/components/PipelineFlowchart.helpers';
import { IInstance, ITask } from '@models/Instance.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

export interface IInstanceAndTasks {
    instance: IInstance;
    tasks: IFlowchartTask[];
}

function useGetInstanceAndTasksFromId(instanceId?: string) {
    return useQuery<Promise<IInstanceAndTasks>, AxiosError, IInstanceAndTasks, [string, string, string | undefined]>({
        queryKey: ['instance', 'tasks', instanceId],
        queryFn: async () => {
            try {
                const instanceRes = await axiosInstance.get<{ instances: IInstance[] }>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}instance`,
                    {
                        params: {
                            find: JSON.stringify({ _id: instanceId }),
                            limit: 1,
                        },
                    }
                );
                const tasksRes = await axiosInstance.get<{ tasks: ITask[] }>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}task`,
                    {
                        params: {
                            find: JSON.stringify({ instance_id: instanceId }),
                            sort: 'create_date',
                            limit: 1000,
                        },
                    }
                );

                return {
                    instance: instanceRes.data.instances[0],
                    tasks: tasksRes.data.tasks.map((t) => ({
                        ...t,
                        appRuleIdentifier: createAppRuleIdentifier(t.config?._app as string, t.config),
                    })),
                };
            } catch (e) {
                console.error(e);
                return Promise.resolve({ instance: {}, tasks: [] });
            }
        },
        enabled: !!instanceId,
    });
}

export default useGetInstanceAndTasksFromId;
