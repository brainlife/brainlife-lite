import axiosInstance from '@/app/axios.config';
import { ITask } from '@/domains/instance/Instance.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { taskQueries } from './taskQueries';

function useStopTask() {
    const queryClient = useQueryClient();
    return useMutation<{ message: string; task: ITask }, AxiosError, string, []>({
        mutationFn: async (taskId: string) => {
            const res = await axiosInstance.put<{ message: string; task: ITask }>(
                `${import.meta.env.VITE_AMARETTI_API_URL}task/stop/${taskId}`
            );
            return res.data;
        },
        onSuccess: (args) => {
            const resTask = args.task;
            if (resTask._id) {
                queryClient.setQueryData(taskQueries.detail(resTask._id).queryKey, resTask);
            }
            if (!resTask.instance_id) return;
            queryClient.invalidateQueries({ queryKey: taskQueries.byInstanceId.root() });
            queryClient.invalidateQueries({ queryKey: taskQueries.project.root() });
            queryClient.invalidateQueries({ queryKey: taskQueries.filters() });
        },
    });
}

export default useStopTask;
