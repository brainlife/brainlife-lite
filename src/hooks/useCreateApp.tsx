import axiosInstance from '@/axios.config';
import { appQueries } from '@/hooks/appQueries';
import { IApp } from '@/models/App.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useCreateApp() {
    const queryClient = useQueryClient();

    return useMutation<IApp, AxiosError, IApp>({
        mutationFn: async (app) => {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { _id: _unusedId, ...appWithoutId } = app;
            const res = await axiosInstance.post(`${import.meta.env.VITE_WAREHOUSE_API_URL}app`, appWithoutId);
            return res.data;
        },
        onSuccess: (createdApp) => {
            queryClient.setQueryData(appQueries.detail(createdApp._id).queryKey, createdApp);
            queryClient.invalidateQueries({ queryKey: appQueries.list().queryKey });
        },
    });
}

export default useCreateApp;
