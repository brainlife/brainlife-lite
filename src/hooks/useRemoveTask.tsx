import axiosInstance from '@/axios.config';
import { IInstanceAndTasks } from '@/features/ProjectProcessingPipeline/hooks/useGetInstancesAndTasksFromGroupId';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useRemoveTask() {
    const queryClient = useQueryClient();
    return useMutation<
        AxiosResponse<{ message: string }>,
        AxiosError,
        { taskId?: string; instanceId?: string; groupId?: number },
        []
    >({
        mutationFn: ({ taskId }) => {
            if (!taskId) throw new Error('No task id');
            return axiosInstance.delete(`${import.meta.env.VITE_AMARETTI_API_URL}task/${taskId}`);
        },
        onSuccess: (_args, { taskId, groupId, instanceId }) => {
            if (!taskId || !groupId || !instanceId) return;
            const instancesTasks = queryClient.getQueryData(['instances', 'tasks', groupId]) as IInstanceAndTasks[];

            if (!instancesTasks) return;

            const foundInstanceIndex = instancesTasks.findIndex(
                (instanceTasks) => instanceTasks.instance._id === instanceId
            );
            if (foundInstanceIndex < 0) return;

            const filteredTasks = instancesTasks[foundInstanceIndex].tasks.filter((t) => t._id !== taskId);

            const update = [...instancesTasks];
            update[foundInstanceIndex] = {
                ...update[foundInstanceIndex],
                tasks: [...filteredTasks],
            };

            queryClient.setQueryData(['instances', 'tasks', groupId], update);
        },
    });
}

export default useRemoveTask;
