import axiosInstance from '@/app/axios.config';
import { IInstance } from './Instance.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { instanceQueries } from './instanceQueries';

function useUpdateInstanceById() {
    const queryClient = useQueryClient();
    return useMutation<IInstance, AxiosError, IInstance, [string]>({
        mutationFn: async (instance) => {
            const res = await axiosInstance.put<IInstance>(
                `${import.meta.env.VITE_AMARETTI_API_URL}instance/${instance._id}`,
                instance
            );
            return res.data;
        },
        mutationKey: ['instance'],
        onSuccess: (res) => {
            if (res._id) {
                queryClient.setQueryData(instanceQueries.byId(res._id).queryKey, res);
            }
            queryClient.invalidateQueries({ queryKey: instanceQueries.project.root() });
        },
    });
}

export default useUpdateInstanceById;
