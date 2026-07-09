import axiosInstance from '@/axios.config';
import { appQueries } from '@/hooks/appQueries';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useDeleteAppById() {
    const queryClient = useQueryClient();

    return useMutation<void, AxiosError, string>({
        mutationFn: async (appId) => {
            await axiosInstance.delete(`${import.meta.env.VITE_WAREHOUSE_API_URL}app/${appId}`);
        },
        onSuccess: (_, appId) => {
            queryClient.removeQueries({ queryKey: appQueries.detail(appId).queryKey });
            queryClient.invalidateQueries({ queryKey: appQueries.list().queryKey });
        },
    });
}

export default useDeleteAppById;
