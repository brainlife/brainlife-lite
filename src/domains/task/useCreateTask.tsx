import axiosInstance from '@/app/axios.config';
import { ITask } from '@/domains/instance/Instance.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { instanceQueries } from '@/domains/instance/instanceQueries';
import { taskQueries } from './taskQueries';

function useCreateTask() {
    const queryClient = useQueryClient();
    return useMutation<{ message: string; task: ITask }, AxiosError<{ message?: string }>, ITask, undefined>({
        mutationFn: async (task) => {
            const res = await axiosInstance.post<{ message: string; task: ITask }>(
                `${import.meta.env.VITE_AMARETTI_API_URL}task`,
                task
            );
            return res.data;
        },
        onSuccess: (res) => {
            const resTask = res.task;
            if (resTask._id) {
                queryClient.setQueryData(taskQueries.detail(resTask._id).queryKey, resTask);
            }
            if (resTask.instance_id) {
                queryClient.invalidateQueries({ queryKey: taskQueries.byInstanceId.root() });
            }
            queryClient.invalidateQueries({ queryKey: instanceQueries.project.root() });
            queryClient.invalidateQueries({ queryKey: taskQueries.project.root() });
            queryClient.invalidateQueries({ queryKey: taskQueries.filters() });
        },
    });
}

export default useCreateTask;
