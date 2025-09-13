import axiosInstance from '@/axios.config';
import { ITask } from '@/models/Instance.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useGetTasksByGroupId(instanceId: string | undefined) {
    return useQuery<{ tasks: ITask[] }, AxiosError, { tasks: ITask[] }, [string, string | undefined]>({
        queryKey: ['tasks', instanceId],
        queryFn: async () => {
            const res = await axiosInstance.get(`${import.meta.env.VITE_AMARETTI_API_URL}task`, {
                params: {
                    find: JSON.stringify({
                        status: { $ne: 'removed' },
                        instance_id: instanceId,
                        service: 'brainlife/ga-launcher',
                    }),
                },
            });
            return res.data;
        },
        enabled: !!instanceId,
    });
}

export default useGetTasksByGroupId;
