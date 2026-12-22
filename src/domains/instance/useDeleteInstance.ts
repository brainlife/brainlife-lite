import axiosInstance from '@/app/axios.config';
import { instanceQueries } from './instanceQueries';
import { taskQueries } from '@/domains/task/taskQueries';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useDeleteInstance() {
    const queryClient = useQueryClient();
    return useMutation<{ status: string }, AxiosError, { instanceId: string }, [string]>({
        mutationFn: async ({ instanceId }) => {
            const res = await axiosInstance.delete<{ status: string }>(
                `${import.meta.env.VITE_AMARETTI_API_URL}instance/${instanceId}`
            );
            return res.data;
        },
        onSuccess: (_res, { instanceId }) => {
            queryClient.removeQueries({ queryKey: instanceQueries.byId(instanceId).queryKey });
            queryClient.removeQueries({ queryKey: taskQueries.byInstanceId.liveTasks(instanceId).queryKey });
            queryClient.invalidateQueries({ queryKey: instanceQueries.project.root() });
            queryClient.invalidateQueries({ queryKey: taskQueries.project.root() });
            queryClient.invalidateQueries({ queryKey: taskQueries.filters() });
        },
        mutationKey: ['instance'],
    });
}

export default useDeleteInstance;
