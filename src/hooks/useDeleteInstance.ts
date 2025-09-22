import axiosInstance from '@/axios.config';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { instanceTasksCompositeQueries } from './instanceTasksCompositeQueries';

function useDeleteInstance() {
    const queryClient = useQueryClient();
    return useMutation<{ status: string }, AxiosError, { instanceId: string }, [string]>({
        mutationFn: async ({ instanceId }) => {
            const res = await axiosInstance.delete(`${import.meta.env.VITE_AMARETTI_API_URL}instance/${instanceId}`);
            return res.data;
        },
        onSuccess: (res, { instanceId }) => {
            const queryKey = instanceTasksCompositeQueries.instance.appTasks(instanceId).queryKey;
            const cached = queryClient.getQueryData(queryKey);
            if (!cached) return;

            queryClient.setQueryData(queryKey, undefined);
            queryClient.invalidateQueries({ queryKey: instanceTasksCompositeQueries.instance.root() });
        },
        mutationKey: ['instance'],
    });
}

export default useDeleteInstance;
