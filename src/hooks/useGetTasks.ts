import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '../axios.config';
import { ITask, IInstance } from '../models/Analysis.model';

function useGetTasks(projectGroupId: number | undefined) {
    return useQuery<AxiosResponse<{ tasks: ITask[] }>, AxiosError, { tasks: ITask[] }, [string, number | undefined]>({
        queryKey: ['tasks', projectGroupId],
        queryFn: async () => {
            const instanceArgs = {
                group_id: projectGroupId,
                name: 'ga-launchers',
            };

            const instanceRes = await axiosInstance.get<{ instances: IInstance[] }>(
                `${import.meta.env.VITE_AMARETTI_API_URL}instance`,
                {
                    params: {
                        find: JSON.stringify(instanceArgs),
                    },
                }
            );

            let instance: IInstance;
            if (instanceRes.data.instances.length >= 1) {
                instance = instanceRes.data.instances[0];
            } else {
                const createdInstance = await axiosInstance.post<IInstance>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}instance`,
                    instanceArgs
                );
                instance = createdInstance.data;
            }

            return axiosInstance.get(`${import.meta.env.VITE_AMARETTI_API_URL}task`, {
                params: {
                    find: JSON.stringify({
                        status: { $ne: 'removed' },
                        instance_id: instance._id,
                        service: 'brainlife/ga-launcher',
                    }),
                },
            });
        },
        enabled: !!projectGroupId,
        select: (data) => data.data,
    });
}

export default useGetTasks;
