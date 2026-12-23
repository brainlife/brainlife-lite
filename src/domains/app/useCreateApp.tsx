import axiosInstance from '@/app/axios.config';
import { appQueries } from './appQueries';
import { IApp, IAppWithInputOutputDatatypes } from './App.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useCreateApp(userId: string | undefined) {
    const queryClient = useQueryClient();

    return useMutation<IApp, AxiosError, IApp>({
        mutationFn: async (app) => {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars -- _id is destructured out to leave it off the create request body
            const { _id: _unusedId, ...appWithoutId } = app;
            const res = await axiosInstance.post<IApp>(`${import.meta.env.VITE_WAREHOUSE_API_URL}app`, appWithoutId);
            return res.data;
        },
        onSuccess: (createdApp) => {
            if (!userId) throw new Error('User ID is required');

            queryClient.setQueryData(
                appQueries.detail(createdApp._id).queryKey,
                createdApp as IAppWithInputOutputDatatypes // this typecast is safe because the app is initially created with empty inputs and outputs
            );
            queryClient.invalidateQueries({ queryKey: appQueries.list().queryKey });
            queryClient.invalidateQueries({ queryKey: appQueries.byUserId(userId).queryKey });
        },
    });
}

export default useCreateApp;
