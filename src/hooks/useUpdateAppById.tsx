import axiosInstance from '@/axios.config';
import { useAuth } from '@/contexts/AuthContext';
import { appQueries } from '@/hooks/appQueries';
import { IApp } from '@/models/App.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useUpdateAppById() {
    const queryClient = useQueryClient();
    const { auth } = useAuth();

    return useMutation<IApp, AxiosError, IApp>({
        mutationFn: async (app) => {
            const res = await axiosInstance.put(`${import.meta.env.VITE_WAREHOUSE_API_URL}app/${app._id}`, app);
            return res.data;
        },
        onSuccess: (updatedApp) => {
            const userId = auth.payload.sub?.toString();
            if (!userId) throw new Error('User ID is required');

            queryClient.invalidateQueries({ queryKey: appQueries.detail(updatedApp._id).queryKey });
            queryClient.invalidateQueries({ queryKey: appQueries.list().queryKey });
            queryClient.invalidateQueries({ queryKey: appQueries.byUserId(userId).queryKey });
        },
    });
}

export default useUpdateAppById;
