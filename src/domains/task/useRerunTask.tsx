import axiosInstance from '@/app/axios.config';
import { ITask } from '@/domains/instance/Instance.model';
import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useRerunTask() {
    return useMutation<{ message: string; task: ITask }, AxiosError, string, []>({
        mutationFn: async (taskId: string) => {
            const res = await axiosInstance.put<{ message: string; task: ITask }>(
                `${import.meta.env.VITE_AMARETTI_API_URL}task/rerun/${taskId}`
            );
            return res.data;
        },
        // onSuccess: (args) => {
        //     const resTask = args.data.task;

        //     if (!resTask._group_id) return;

        //     const instancesTasks = queryClient.getQueryData([
        //         'instances',
        //         'tasks',
        //         resTask._group_id,
        //     ]) as IInstanceAndTasks[];

        //     if (!instancesTasks) return;

        //     const foundInstanceIndex = instancesTasks.findIndex(
        //         (instanceTasks) => instanceTasks.instance._id === resTask?.instance_id
        //     );
        //     if (foundInstanceIndex < 0) return;

        //     const foundTaskIndex = instancesTasks[foundInstanceIndex].tasks.findIndex((t) => t._id === resTask._id);
        //     if (foundTaskIndex < 0) return;

        //     const updatedTasks = [...instancesTasks[foundInstanceIndex].tasks];
        //     updatedTasks[foundTaskIndex] = {
        //         ...updatedTasks[foundTaskIndex],
        //         ...resTask,
        //     };

        //     const update = [...instancesTasks];
        //     update[foundInstanceIndex] = {
        //         ...update[foundInstanceIndex],
        //         tasks: updatedTasks,
        //     };

        //     queryClient.setQueryData(['instances', 'tasks', resTask._group_id], update);
        // },
    });
}

export default useRerunTask;
