import axiosInstance from '@/axios.config';
import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useRemoveTask() {
    return useMutation<{ message: string }, AxiosError, { taskId?: string; instanceId?: string; groupId?: number }, []>(
        {
            mutationFn: async ({ taskId }) => {
                if (!taskId) throw new Error('No task id');
                const res = await axiosInstance.delete(`${import.meta.env.VITE_AMARETTI_API_URL}task/${taskId}`);
                return res.data;
            },
            // onSuccess: (_args, { taskId, groupId, instanceId }) => {
            //     if (!taskId || !groupId || !instanceId) return;
            //     const instancesTasks = queryClient.getQueryData(['instances', 'tasks', groupId]) as IInstanceAndTasks[];

            //     if (!instancesTasks) return;

            //     const foundInstanceIndex = instancesTasks.findIndex(
            //         (instanceTasks) => instanceTasks.instance._id === instanceId
            //     );
            //     if (foundInstanceIndex < 0) return;

            //     const filteredTasks = instancesTasks[foundInstanceIndex].tasks.filter((t) => t._id !== taskId);

            //     const update = [...instancesTasks];
            //     update[foundInstanceIndex] = {
            //         ...update[foundInstanceIndex],
            //         tasks: [...filteredTasks],
            //     };

            //     queryClient.setQueryData(['instances', 'tasks', groupId], update);
            // },
        }
    );
}

export default useRemoveTask;
