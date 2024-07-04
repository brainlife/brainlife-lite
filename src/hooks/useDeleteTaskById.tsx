import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '../axios.config';
import { ITask } from '../models/Analysis.model';

function useDeleteTaskById() {
    const queryClient = useQueryClient();
    return useMutation<AxiosResponse, AxiosError, { taskId: string; instanceId: string }, [string]>({
        mutationFn: ({ taskId }) => {
            return axiosInstance.delete(`${import.meta.env.VITE_AMARETTI_API_URL}task/${taskId}`);
        },
        onSuccess: (res, { taskId, instanceId }) => {
            const tasksQueryData = queryClient.getQueryData(['tasks', instanceId]) as AxiosResponse<{
                tasks: ITask[];
            }>;
            if (!tasksQueryData || !tasksQueryData.data) return;

            const tasksUpdate = tasksQueryData.data.tasks.filter((x) => x._id !== taskId);
            queryClient.setQueryData(['tasks', instanceId], {
                ...tasksQueryData,
                data: { tasks: tasksUpdate },
            });
        },
        mutationKey: ['task'],
    });
}

export default useDeleteTaskById;
