import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '@/axios.config';
import { ITask } from '@/models/Instance.model';
import { IInstanceAndTasks } from '@/features/ProjectProcessingPipeline/hooks/useGetInstancesAndTasksFromGroupId';

function useRerunTask() {
    const queryClient = useQueryClient();
    return useMutation<AxiosResponse<{ message: string; task: ITask }>, AxiosError, string, []>({
        mutationFn: (taskId: string) => {
            return axiosInstance.put(`${import.meta.env.VITE_AMARETTI_API_URL}task/rerun/${taskId}`);
        },
        onSuccess: (args) => {
            const resTask = args.data.task;

            if (!resTask._group_id) return;

            const instancesTasks = queryClient.getQueryData([
                'instances',
                'tasks',
                resTask._group_id,
            ]) as IInstanceAndTasks[];

            if (!instancesTasks) return;

            const foundInstanceIndex = instancesTasks.findIndex(
                (instanceTasks) => instanceTasks.instance._id === resTask?.instance_id
            );
            if (foundInstanceIndex < 0) return;

            const foundTaskIndex = instancesTasks[foundInstanceIndex].tasks.findIndex((t) => t._id === resTask._id);
            if (foundTaskIndex < 0) return;

            const updatedTasks = [...instancesTasks[foundInstanceIndex].tasks];
            updatedTasks[foundTaskIndex] = {
                ...updatedTasks[foundTaskIndex],
                ...resTask,
            };

            const update = [...instancesTasks];
            update[foundInstanceIndex] = {
                ...update[foundInstanceIndex],
                tasks: updatedTasks,
            };

            queryClient.setQueryData(['instances', 'tasks', resTask._group_id], update);
        },
    });
}

export default useRerunTask;
