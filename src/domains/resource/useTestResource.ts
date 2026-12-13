import axiosInstance from '@/app/axios.config';
import { resourceQueries } from './resourceQueries';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

interface IResourceTestResponse {
    status?: string;
    status_msg?: string;
}

function useTestResource(resourceId: string | undefined) {
    const queryClient = useQueryClient();

    return useMutation<IResourceTestResponse, AxiosError<{ message?: string }>, void>({
        mutationFn: async () => {
            const res = await axiosInstance.put<IResourceTestResponse>(
                `${import.meta.env.VITE_AMARETTI_API_URL}resource/test/${resourceId}`
            );
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: resourceQueries.resource.byId(resourceId).queryKey });
        },
    });
}

export default useTestResource;
