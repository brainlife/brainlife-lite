import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/axios.config';
import { AxiosError, AxiosResponse } from 'axios';
import { IPublication } from '@models/Publication.model';

function useGetPublications() {
    return useQuery<
        AxiosResponse<{
            count: number;
            pubs: IPublication[];
        }>,
        AxiosError,
        { count: number; pubs: IPublication[] },
        [string]
    >({
        queryKey: ['publications'],
        queryFn: async () => {
            const res = await axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}pub`);
            return res.data;
        },
    });
}

export default useGetPublications;
