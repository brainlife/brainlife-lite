import axiosInstance from '@/axios.config';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { taskQueries } from './taskQueries';

function useDeleteTaskById() {
    const queryClient = useQueryClient();
    return useMutation<{ status: string }, AxiosError, { taskId: string; instanceId: string }, [string]>({
        mutationFn: async ({ taskId }) => {
            const res = await axiosInstance.delete(`${import.meta.env.VITE_AMARETTI_API_URL}task/${taskId}`);
            return res.data;
        },
        onSuccess: (_, { taskId, instanceId }) => {
            const queryKey = taskQueries.filter({
                find: {
                    status: { $ne: 'removed' },
                    instance_id: instanceId,
                    service: 'brainlife/ga-launcher',
                },
            }).queryKey;

            const cachedTasks = queryClient.getQueryData(queryKey);
            if (!cachedTasks) return;

            const tasksUpdate = cachedTasks.filter((x) => x._id !== taskId);
            queryClient.setQueryData(queryKey, tasksUpdate);
        },
        mutationKey: ['task'],
    });
}

export default useDeleteTaskById;
