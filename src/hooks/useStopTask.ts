import axiosInstance from '@/axios.config';
import { ITask } from '@/models/Instance.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { instanceTasksCompositeQueries } from './instanceTasksCompositeQueries';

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

            if (!resTask._group_id) return;

            const queryKey = instanceTasksCompositeQueries.group.id(resTask._group_id).queryKey;
            const cached = queryClient.getQueryData(queryKey);

            if (!cached) return;

            const foundInstanceIndex = cached.findIndex(
                (instanceTasks) => instanceTasks.instance._id === resTask?.instance_id
            );
            if (foundInstanceIndex < 0) return;

            const foundTaskIndex = cached[foundInstanceIndex].tasks.findIndex((t) => t._id === resTask._id);
            if (foundTaskIndex < 0) return;

            const updatedTasks = [...cached[foundInstanceIndex].tasks];
            updatedTasks[foundTaskIndex] = {
                ...updatedTasks[foundTaskIndex],
                ...resTask,
            };

            const update = [...cached];
            update[foundInstanceIndex] = {
                ...update[foundInstanceIndex],
                tasks: updatedTasks,
            };

            queryClient.setQueryData(queryKey, { ...update });
        },
    });
}

export default useStopTask;
