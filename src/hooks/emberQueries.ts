import axios from 'axios';
import { IEmberResponse, IEmberDataset } from '@/models/Ember.model';
import { keepPreviousData, queryOptions } from '@tanstack/react-query';

export const emberQueries = {
    all: () => ['ember'],
    datasets: () => [...emberQueries.all(), 'datasets'],
    list: (params?: {
        draft?: boolean;
        empty?: boolean;
        embargoed?: boolean;
        starred?: boolean;
        page?: number;
        pageSize?: number;
        search?: string;
    }) =>
        queryOptions({
            queryKey: [...emberQueries.datasets(), 'list', params],
            queryFn: async ({ signal }): Promise<IEmberResponse> => {
                const searchParams = new URLSearchParams({
                    draft: String(params?.draft ?? true),
                    empty: String(params?.empty ?? false),
                    embargoed: String(params?.embargoed ?? false),
                    starred: String(params?.starred ?? false),
                    page_size: String(params?.pageSize ?? 20),
                    ordering: '-modified',
                });

                if (params?.search) searchParams.set('search', params.search);

                if (params?.page) {
                    searchParams.append('page', String(params.page));
                }

                const response = await axios.get<IEmberResponse>(
                    `https://api-dandi.emberarchive.org/api/dandisets/?${searchParams.toString()}`,
                    { signal }
                );

                return response.data;
            },
            refetchOnWindowFocus: false,
            staleTime: 5 * 60 * 1000,
            gcTime: 30 * 60 * 1000,
            placeholderData: keepPreviousData,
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

                    const response = await axios.get<IEmberResponse>(
                        `https://api-dandi.emberarchive.org/api/dandisets/?${searchParams.toString()}`
                    );

                    return response.data;
                }

                const response = await axios.get<IEmberDataset>(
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

                const response = await axios.get<IEmberResponse>(
                    `https://api-dandi.emberarchive.org/api/dandisets/?${searchParams.toString()}`
                );

                return response.data;
            },
        }),
};
