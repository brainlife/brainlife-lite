import axiosInstance from '@/axios.config';
import { IInstance, ITask } from '@models/Instance.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

export interface IInstanceAndTasks {
    instance: IInstance;
    tasks: ITask[];
}

function useGetInstanceAndTasksFromId(instanceId?: string) {
    return useQuery<
        Promise<{ instance: IInstance; tasks: ITask[] }>,
        AxiosError,
        { instance: IInstance; tasks: ITask[] },
        [string, string, string | undefined]
    >({
        queryKey: ['instance', 'tasks', instanceId],
        queryFn: async () => {
            console.log({ instanceId });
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
                    tasks: tasksRes.data.tasks,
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
