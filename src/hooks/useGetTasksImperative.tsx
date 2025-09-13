import axiosInstance from '@/axios.config';
import { ITask } from '@/models/Instance.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IQueryFilters, taskQueries } from './taskQueries';

function useGetTasksImperative() {
    const queryClient = useQueryClient();

    return useMutation<ITask[], AxiosError, IQueryFilters, [string, string | undefined]>({
        mutationFn: async (params) => {
            const res = await axiosInstance.get<{ tasks: ITask[] }>(`${import.meta.env.VITE_AMARETTI_API_URL}task`, {
                params: {
                    find: JSON.stringify(params.find),
                    sort: params.sort,
                    limit: params.limit,
                },
            });
            return res?.data?.tasks ?? [];
        },
        onSuccess: (res, params) => {
            queryClient.setQueryData(taskQueries.filter(params).queryKey, res);

            res.forEach((task) => {
                if (!task._id) return;
                queryClient.setQueryData(taskQueries.detail(task._id).queryKey, task);
            });
        },
    });
}

export default useGetTasksImperative;
