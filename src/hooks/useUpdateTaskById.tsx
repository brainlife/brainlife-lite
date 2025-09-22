import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import axiosInstance from '@/axios.config';
import { ITask } from '@/models/Instance.model';
import { taskQueries } from './taskQueries';
import { instanceTasksCompositeQueries } from './instanceTasksCompositeQueries';

function useUpdateTaskById() {
    const queryClient = useQueryClient();
    return useMutation<ITask, AxiosError, Partial<ITask>, [string]>({
        mutationFn: async (task: Partial<ITask>) => {
            const res = await axiosInstance.put(`${import.meta.env.VITE_AMARETTI_API_URL}task/${task._id}`, task);
            return res.data;
        },
        mutationKey: ['task'],
        onSuccess: (res) => {
            queryClient.setQueryData(taskQueries.detail(res._id).queryKey, res);

            const cached = queryClient.getQueryData(
                instanceTasksCompositeQueries.instance.appTasks(res.instance_id).queryKey
            );
            if (!cached?.tasks) return;

            const tasksUpdate = [...cached.tasks];
            const indexToUpdate = tasksUpdate.findIndex((task) => task._id === res._id);
            if (indexToUpdate < 0) return;

            tasksUpdate[indexToUpdate] = { ...tasksUpdate[indexToUpdate], ...res };

            queryClient.setQueryData(instanceTasksCompositeQueries.instance.appTasks(res.instance_id).queryKey, {
                ...cached,
                tasks: tasksUpdate,
            });
        },
    });
}

export default useUpdateTaskById;
