import axiosInstance from '@/axios.config';
import { IEmberResponse, IEmberDataset } from '@/models/Ember.model';
import { queryOptions } from '@tanstack/react-query';

export const emberQueries = {
    all: () => ['ember'],
    datasets: () => [...emberQueries.all(), 'datasets'],
    list: (params?: { draft?: boolean; empty?: boolean; embargoed?: boolean; starred?: boolean; page?: number }) =>
        queryOptions({
            queryKey: [...emberQueries.datasets(), 'list', params],
            queryFn: async (): Promise<IEmberResponse> => {
                const searchParams = new URLSearchParams({
                    draft: String(params?.draft ?? true),
                    empty: String(params?.empty ?? false),
                    embargoed: String(params?.embargoed ?? false),
                    starred: String(params?.starred ?? false),
                    ordering: '-modified',
                    page_size: '100', // Get all datasets
                });

                if (params?.page) {
                    searchParams.append('page', String(params.page));
                }

                const response = await axiosInstance.get<IEmberResponse>(
                    `https://api-dandi.emberarchive.org/api/dandisets/?${searchParams.toString()}`
                );

                return response.data;
            },
            refetchOnWindowFocus: false,
            refetchOnMount: false,
        }),
    detail: (identifier?: string) =>
        queryOptions({
            queryKey: [...emberQueries.datasets(), 'detail', identifier],
            queryFn: async (): Promise<IEmberDataset | IEmberResponse> => {
                if (!identifier) {
                    // If no identifier provided, return all datasets
                    const searchParams = new URLSearchParams({
                        draft: 'true',
                        empty: 'false',
                        embargoed: 'false',
                        starred: 'false',
                        ordering: '-modified',
                        page_size: '100',
                    });

                    const response = await axiosInstance.get<IEmberResponse>(
                        `https://api-dandi.emberarchive.org/api/dandisets/?${searchParams.toString()}`
                    );

                    return response.data;
                }

                const response = await axiosInstance.get<IEmberDataset>(
                    `https://api-dandi.emberarchive.org/api/dandisets/${identifier}/`
                );

                return response.data;
            },
        }),
    search: (
        query: string,
        params?: { draft?: boolean; empty?: boolean; embargoed?: boolean; starred?: boolean; page?: number }
    ) =>
        queryOptions({
            queryKey: [...emberQueries.datasets(), 'search', query, params],
            queryFn: async (): Promise<IEmberResponse> => {
                const searchParams = new URLSearchParams({
                    search: query,
                    draft: String(params?.draft ?? true),
                    empty: String(params?.empty ?? false),
                    embargoed: String(params?.embargoed ?? false),
                    starred: String(params?.starred ?? false),
                    ordering: '-modified',
                    page_size: '100',
                });

                if (params?.page) {
                    searchParams.append('page', String(params.page));
                }

                const response = await axiosInstance.get<IEmberResponse>(
                    `https://api-dandi.emberarchive.org/api/dandisets/?${searchParams.toString()}`
                );

                return response.data;
            },
        }),
};
