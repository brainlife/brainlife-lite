import axiosInstance from '@/axios.config';
import { IInstanceAndTasks } from '@/features/ProjectProcessingPipeline/hooks/useGetInstancesAndTasksFromGroupId';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { AxiosResponse, AxiosError } from 'axios';

function useDeleteInstance() {
    const queryClient = useQueryClient();
    return useMutation<AxiosResponse, AxiosError, { instanceId: string }, [string]>({
        mutationFn: ({ instanceId }) => {
            return axiosInstance.delete(`${import.meta.env.VITE_AMARETTI_API_URL}instance/${instanceId}`);
        },
        onSuccess: (res, { instanceId }) => {
            const queryData = queryClient.getQueryData(['instance', 'tasks', instanceId]) as IInstanceAndTasks;
            if (!queryData) return;

            queryClient.setQueryData(['instance', 'tasks', instanceId], undefined);
            queryClient.invalidateQueries({ predicate: (query) => query.queryKey.includes('instance') });
        },
        mutationKey: ['instance'],
    });
}

export default useDeleteInstance;
