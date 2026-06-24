import axiosInstance from '@/axios.config';
import { appQueries } from '@/hooks/appQueries';
import { IApp } from '@/models/App.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useUpdateAppById() {
    const queryClient = useQueryClient();

    return useMutation<IApp, AxiosError, IApp>({
        mutationFn: async (app) => {
            const res = await axiosInstance.put(`${import.meta.env.VITE_WAREHOUSE_API_URL}app/${app._id}`, app);
            return res.data;
        },
        onSuccess: (updatedApp) => {
            queryClient.setQueryData(appQueries.detail(updatedApp._id).queryKey, updatedApp);
            queryClient.invalidateQueries({ queryKey: appQueries.editDetail(updatedApp._id).queryKey });
            queryClient.invalidateQueries({ queryKey: appQueries.list().queryKey });
        },
    });
}

export default useUpdateAppById;
