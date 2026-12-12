import axiosInstance from '@/app/axios.config';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { resourceQueries } from './resourceQueries';

function useDeleteResource() {
    const queryClient = useQueryClient();

    return useMutation<void, AxiosError, string>({
        mutationFn: async (resourceId) => {
            await axiosInstance.delete(`${import.meta.env.VITE_AMARETTI_API_URL}resource/${resourceId}`);
        },
        onSuccess: (_, resourceId) => {
            queryClient.removeQueries({ queryKey: resourceQueries.resource.byId(resourceId).queryKey });
            queryClient.invalidateQueries({ queryKey: resourceQueries.all() });
        },
    });
}

export default useDeleteResource;
