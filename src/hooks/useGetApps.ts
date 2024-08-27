import axiosInstance from '@/axios.config';
import { IApp, IBrainlifeLiteApp } from '@/models/App.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useGetApps() {
    return useQuery<IBrainlifeLiteApp[], AxiosError, IBrainlifeLiteApp[], [string]>({
        queryKey: ['apps'],
        queryFn: async () => {
            const response = await axiosInstance.get<IApp[]>(`${import.meta.env.VITE_WAREHOUSE_API_URL}app/query`); // inputs and outputs are populated
            response.data = response.data.map((app) => {
                const tag = app.tags && app.tags.length > 0 ? app.tags[0] : 'Other';
                return {
                    ...app,
                    appType: tag,
                };
            });
            return (response as AxiosResponse<IBrainlifeLiteApp[]>).data;
        },
    });
}

export default useGetApps;
