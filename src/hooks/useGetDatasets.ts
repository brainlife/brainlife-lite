import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '../axios.config';

function useGetDatasets() {
    return useQuery<AxiosResponse, AxiosError, { count: number }>({
        queryKey: ['datasets'],
        queryFn: () =>
            axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}datalad/datasets`, {
                params: {
                    find: JSON.stringify({
                        removed: false,
                        path: { $not: { $regex: '^OpenNeuroDatasets/' } },
                    }),
                    select: 'path name dataset_description stats version',
                    sort: '-create_date',
                    limit: 0,
                },
            }),
    });
}

export default useGetDatasets;
