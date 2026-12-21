import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import axiosInstance from '@/app/axios.config';
import { ITask } from '@/domains/instance/Instance.model';
import { taskQueries } from './taskQueries';

function useUpdateTaskById() {
    const queryClient = useQueryClient();
    return useMutation<ITask, AxiosError, Partial<ITask>, [string]>({
        mutationFn: async (task: Partial<ITask>) => {
            const res = await axiosInstance.put<ITask>(
                `${import.meta.env.VITE_AMARETTI_API_URL}task/${task._id}`,
                task
            );
            return res.data;
        },
        mutationKey: ['task'],
        onSuccess: (res) => {
            queryClient.setQueryData(taskQueries.detail(res._id).queryKey, res);
            if (!res.instance_id) return;
            queryClient.invalidateQueries({ queryKey: taskQueries.byInstanceId.root() });
            queryClient.invalidateQueries({ queryKey: taskQueries.project.root() });
            queryClient.invalidateQueries({ queryKey: taskQueries.filters() });
        },
    });
}

export default useUpdateTaskById;
