import axiosInstance from '@/axios.config';
import { useAuth } from '@/contexts/AuthContext';
import { appQueries } from '@/hooks/appQueries';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useDeleteAppById() {
    const queryClient = useQueryClient();
    const { auth } = useAuth();

    return useMutation<void, AxiosError, string>({
        mutationFn: async (appId) => {
            await axiosInstance.delete(`${import.meta.env.VITE_WAREHOUSE_API_URL}app/${appId}`);
        },
        onSuccess: (_, appId) => {
            const userId = auth.payload.sub?.toString();
            if (!userId) throw new Error('User ID is required');

            queryClient.removeQueries({ queryKey: appQueries.detail(appId).queryKey });
            queryClient.invalidateQueries({ queryKey: appQueries.list().queryKey });
            queryClient.invalidateQueries({ queryKey: appQueries.byUserId(userId).queryKey });
        },
    });
}

export default useDeleteAppById;
