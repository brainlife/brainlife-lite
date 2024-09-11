import axiosInstance from '@/axios.config';
import { IApp } from '@/models/App.model';
import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useGetAppByIdAsync() {
    return useMutation<IApp | null, AxiosError, string | undefined, [string, string | undefined]>({
        mutationFn: async (appId: string | undefined) => {
            const appRes = await axiosInstance.get<{ count: number; apps: IApp[] }>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}app?`,
                {
                    params: {
                        find: JSON.stringify({ _id: appId }),
                        populate: `inputs.datatype outputs.datatype`,
                        limit: 1,
                    },
                }
            );

            if (appRes.data.apps.length === 0) {
                return null;
            } else {
                // I assume that we will never receive more than one app from this API as we have set limit: 1.
                return appRes.data.apps[0];
            }
        },
    });
}

export default useGetAppByIdAsync;
