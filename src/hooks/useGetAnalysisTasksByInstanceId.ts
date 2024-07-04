import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '../axios.config';
import { ITask } from '../models/Analysis.model';

function useGetTasksByGroupId(instanceId: string | undefined) {
    return useQuery<AxiosResponse<{ tasks: ITask[] }>, AxiosError, { tasks: ITask[] }, [string, string | undefined]>({
        queryKey: ['tasks', instanceId],
        queryFn: async () => {
            return axiosInstance.get(`${import.meta.env.VITE_AMARETTI_API_URL}task`, {
                params: {
                    find: JSON.stringify({
                        status: { $ne: 'removed' },
                        instance_id: instanceId,
                        service: 'brainlife/ga-launcher',
                    }),
                },
            });
        },
        enabled: !!instanceId,
        select: (data) => data.data,
    });
}

export default useGetTasksByGroupId;
