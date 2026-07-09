import axiosInstance from '@/axios.config';
import { IResource } from '@/models/Resource.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { resourceQueries } from './resourceQueries';

function useUpdateResource() {
    const queryClient = useQueryClient();

    return useMutation<IResource, AxiosError, IResource>({
        mutationFn: async (resource) => {
            const res = await axiosInstance.put(
                `${import.meta.env.VITE_AMARETTI_API_URL}resource/${resource._id}`,
                resource
            );
            return res.data;
        },
        onSuccess: (updatedResource) => {
            queryClient.invalidateQueries({ queryKey: resourceQueries.all() });
            queryClient.invalidateQueries({
                queryKey: resourceQueries.resource.byId(updatedResource._id).queryKey,
            });
        },
    });
}

export default useUpdateResource;
