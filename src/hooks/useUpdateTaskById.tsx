import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '../axios.config';
import { ITask } from '../models/Analysis.model';

function useUpdateTaskById() {
    const queryClient = useQueryClient();
    return useMutation<AxiosResponse<ITask>, AxiosError, Partial<ITask>, [string]>({
        mutationFn: (task: Partial<ITask>) => {
            return axiosInstance.put(`${import.meta.env.VITE_AMARETTI_API_URL}task/${task._id}`, task);
        },
        mutationKey: ['task'],
        onSuccess: (res) => {
            queryClient.setQueryData(['task', res.data._id], res);
            const tasksQueryData = queryClient.getQueryData(['tasks', res.data._group_id]) as AxiosResponse<{
                tasks: ITask[];
            }>;
            console.log({ tasksQueryData, res: res.data });
            if (!tasksQueryData || !tasksQueryData.data) return;

            const tasksUpdate = [...tasksQueryData.data.tasks];
            const indexToUpdate = tasksUpdate.findIndex((task) => task._id === res.data._id);
            if (indexToUpdate < 0) return;

            tasksUpdate[indexToUpdate] = { ...res.data };

            queryClient.setQueryData(['tasks', res.data._group_id], {
                ...tasksQueryData,
                data: { tasks: tasksUpdate },
            });
            console.log({ tasksQueryData: queryClient.getQueryData(['tasks', res.data._group_id]), res: res.data });
        },
    });
}

export default useUpdateTaskById;
