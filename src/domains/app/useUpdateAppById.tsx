import axiosInstance from '@/app/axios.config';
import { appQueries } from './appQueries';
import { IApp } from './App.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useUpdateAppById(userId: string | undefined) {
    const queryClient = useQueryClient();

    return useMutation<IApp, AxiosError, IApp>({
        mutationFn: async (app) => {
            const res = await axiosInstance.put<IApp>(`${import.meta.env.VITE_WAREHOUSE_API_URL}app/${app._id}`, app);
            return res.data;
        },
        onSuccess: (updatedApp) => {
            if (!userId) throw new Error('User ID is required');

            queryClient.invalidateQueries({ queryKey: appQueries.detail(updatedApp._id).queryKey });
            queryClient.invalidateQueries({ queryKey: appQueries.list().queryKey });
            queryClient.invalidateQueries({ queryKey: appQueries.byUserId(userId).queryKey });
        },
    });
}

export default useUpdateAppById;
