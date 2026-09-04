import axiosInstance from '@/axios.config';
import { IResource } from '@/models/Resource.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { resourceQueries } from './resourceQueries';

function useCreateResource() {
    const queryClient = useQueryClient();

    return useMutation<IResource, AxiosError, Partial<IResource>>({
        mutationFn: async (resource) => {
            const res = await axiosInstance.post(`${import.meta.env.VITE_AMARETTI_API_URL}resource`, resource);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: resourceQueries.all() });
        },
    });
}

export default useCreateResource;
