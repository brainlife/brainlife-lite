import axiosInstance from '@/axios.config';
import { IApp } from '@/models/App.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useGetApps() {
    return useQuery<
        AxiosResponse<{ apps: IApp[]; count: number }>,
        AxiosError,
        { apps: IApp[]; count: number },
        [string]
    >({
        queryKey: ['apps'],
        queryFn: async () => {
            const response = await axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}app`);
            return response.data;
        },
    });
}

export default useGetApps;
