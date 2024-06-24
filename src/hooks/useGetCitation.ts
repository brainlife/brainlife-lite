import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '../axios.config';

function useGetCitation(doi: string | undefined, citationFormat: string) {
    return useQuery<AxiosResponse<string>, AxiosError, string, [string, string | undefined, string]>({
        queryKey: ['citation', doi, citationFormat],
        queryFn: () => {
            return axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}pub/doi`, {
                params: {
                    doi: doi,
                    accept: citationFormat,
                },
            });
        },
        select: (data) => data.data,
        enabled: !!doi,
    });
}

export default useGetCitation;
