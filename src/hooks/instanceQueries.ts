import axiosInstance from '@/axios.config';
import { IInstance } from '@/models/Instance.model';
import { queryOptions } from '@tanstack/react-query';
import { IQueryFilters } from './taskQueries';

export const instanceQueries = {
    all: () => ['instances'],
    filters: () => [...instanceQueries.all(), 'filters'],
    filter: (filters: IQueryFilters, enabled?: boolean) =>
        queryOptions({
            queryKey: [...instanceQueries.filters(), filters],
            queryFn: async () => {
                const res = await axiosInstance.get<{ instances: IInstance[] }>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}instance`,
                    {
                        params: {
                            find: JSON.stringify(filters.find),
                            sort: filters.sort,
                            limit: filters.limit,
                        },
                    }
                );
                return res.data.instances ?? [];
            },
            enabled: enabled ?? true,
        }),
    details: () => [...instanceQueries.all(), 'details'],
    detail: (filters: IQueryFilters) =>
        queryOptions({
            queryKey: [...instanceQueries.details(), filters],
            queryFn: async () => {
                const res = await axiosInstance.get<{ instances: IInstance[] }>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}instance`,
                    {
                        params: {
                            find: JSON.stringify(filters.find),
                            sort: filters.sort,
                            limit: 1,
                        },
                    }
                );
                return res.data.instances?.[0] ?? null;
            },
        }),
};
