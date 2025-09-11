import axiosInstance from '@/axios.config';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useGetCitation(doi: string | undefined, citationFormat: string) {
    return useQuery<string, AxiosError, string, [string, string | undefined, string]>({
        queryKey: ['citation', doi, citationFormat],
        queryFn: async () => {
            const res = await axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}pub/doi`, {
                params: {
                    doi: doi,
                    accept: citationFormat,
                },
            });
            return res.data;
        },
        enabled: !!doi,
    });
}

export default useGetCitation;
