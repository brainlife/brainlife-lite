import axiosInstance from '@/axios.config';
import { resourceQueries } from '@/hooks/resourceQueries';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { useSnackbar } from 'notistack';

interface IResourceTestResponse {
    status?: string;
    status_msg?: string;
}

function useTestResource(resourceId: string | undefined) {
    const queryClient = useQueryClient();
    const { enqueueSnackbar } = useSnackbar();

    return useMutation<IResourceTestResponse, AxiosError<{ message?: string }>, void>({
        mutationFn: async () => {
            const res = await axiosInstance.put<IResourceTestResponse>(
                `${import.meta.env.VITE_AMARETTI_API_URL}resource/test/${resourceId}`
            );
            return res.data;
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: resourceQueries.resource.byId(resourceId).queryKey });
            if (data.status === 'ok') {
                enqueueSnackbar('Resource test passed', { variant: 'success' });
            } else {
                enqueueSnackbar(data.status_msg ?? 'Resource test failed', { variant: 'warning' });
            }
        },
        onError: (error) => {
            enqueueSnackbar(error.response?.data?.message ?? 'Resource test failed', { variant: 'error' });
        },
    });
}

export default useTestResource;
