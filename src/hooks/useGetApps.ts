import axiosInstance from '@/axios.config';
import { IApp } from '@/models/App.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useGetApps() {
    return useQuery<AxiosResponse<IApp[]>, AxiosError, IApp[], [string]>({
        queryKey: ['apps'],
        queryFn: async () => {
            const response = await axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}app/query`);
            return response.data;
        },
    });
}

export default useGetApps;
