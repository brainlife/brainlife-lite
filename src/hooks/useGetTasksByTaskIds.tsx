import axiosInstance from '@/axios.config';
import { ITask } from '@/models/Instance.model';
import { useQuery, useQueryClient } from '@tanstack/react-query';

function useGetTasksByTaskIds(taskIds?: string[]) {
    const queryClient = useQueryClient();

    return useQuery({
        queryKey: ['tasks', ...(taskIds ?? [])],
        queryFn: async () => {
            const res = await axiosInstance.get<{ tasks: ITask[] }>(`${import.meta.env.VITE_AMARETTI_API_URL}task`, {
                params: {
                    find: JSON.stringify({ _id: { $in: taskIds } }),
                },
            });

            res.data.tasks.forEach((task) => {
                if (!task._id) return;
                queryClient.setQueryData(['task', task._id], task);
            });

            return res;
        },
        select: (res) => {
            return res.data.tasks;
        },
        enabled: taskIds && taskIds.length > 0,
    });
}

export default useGetTasksByTaskIds;
