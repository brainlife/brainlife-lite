import axiosInstance from '@/app/axios.config';
import { IResource } from './Resource.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { resourceQueries } from './resourceQueries';

type UpdateResourcePayload = Partial<IResource> & { _id: string };

function useUpdateResource() {
    const queryClient = useQueryClient();

    return useMutation<IResource, AxiosError, UpdateResourcePayload>({
        mutationFn: async (resource) => {
            const res = await axiosInstance.put<IResource>(
                `${import.meta.env.VITE_AMARETTI_API_URL}resource/${resource._id}`,
                resource
            );
            return res.data;
        },
        onSuccess: async (updatedResource) => {
            await queryClient.invalidateQueries({ queryKey: resourceQueries.all() });
            await queryClient.invalidateQueries({
                queryKey: resourceQueries.resource.byId(updatedResource._id).queryKey,
            });
        },
    });
}

export default useUpdateResource;
