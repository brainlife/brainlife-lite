import axiosInstance from '@/app/axios.config';
import { queryOptions } from '@tanstack/react-query';

export const citationQueries = {
    all: () => ['citations'],
    byDoi: (doi: string | undefined, citationFormat: string) =>
        queryOptions({
            queryKey: [...citationQueries.all(), doi, citationFormat],
            queryFn: async () => {
                const res = await axiosInstance.get<string>(`${import.meta.env.VITE_WAREHOUSE_API_URL}pub/doi`, {
                    params: {
                        doi,
                        accept: citationFormat,
                    },
                });
                return res.data;
            },
            retry: false,
            enabled: !!doi,
        }),
};
