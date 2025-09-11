import axiosInstance from '@/axios.config';
import { IInstance } from '@/models/Instance.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { instanceTasksCompositeQueries } from './instanceTasksCompositeQueries';

function useUpdateInstanceById() {
    const queryClient = useQueryClient();
    return useMutation<IInstance, AxiosError, IInstance, [string]>({
        mutationFn: async (instance) => {
            const res = await axiosInstance.put(
                `${import.meta.env.VITE_AMARETTI_API_URL}instance/${instance._id}`,
                instance
            );
            return res.data;
        },
        mutationKey: ['instance'],
        onSuccess: (res) => {
            const cached = queryClient.getQueryData(instanceTasksCompositeQueries.group.id(res.group_id).queryKey);
            if (!cached) return;

            const update = [...cached];
            const index = update.findIndex((instance) => instance.instance._id === res._id);
            if (index < 0) return;
            update[index] = {
                ...update[index],
                ...res,
            };

            queryClient.setQueryData(instanceTasksCompositeQueries.group.id(res.group_id).queryKey, update);
        },
    });
}

export default useUpdateInstanceById;
