import axiosInstance from '@/axios.config';
import { IApp, IBrainlifeLiteApp } from '@/models/App.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useGetApps() {
    return useQuery<AxiosResponse<IApp[]>, AxiosError, IBrainlifeLiteApp[], [string]>({
        queryKey: ['apps'],
        queryFn: () => {
            return axiosInstance.get<IApp[]>(`${import.meta.env.VITE_WAREHOUSE_API_URL}app/query`); // inputs and outputs are populated
        },
        select: (data) => {
            return data.data.map((app) => {
                const tag = app.tags && app.tags.length > 0 ? app.tags[0] : 'Other';
                return {
                    ...app,
                    appType: tag,
                };
            });
        },
    });
}

export default useGetApps;
