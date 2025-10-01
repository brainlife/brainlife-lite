import axiosInstance from '@/axios.config';
import { IDandiResponse, IDandiset, IDandiVersionDetails } from '@/models/Dandi.model';
import { queryOptions } from '@tanstack/react-query';

export const dandiQueries = {
    all: () => ['dandi'],
    dandisets: () => [...dandiQueries.all(), 'dandisets'],
    list: (params?: { draft?: boolean; empty?: boolean; embargoed?: boolean; starred?: boolean; page?: number }) =>
        queryOptions({
            queryKey: [...dandiQueries.dandisets(), 'list', params],
            queryFn: async (): Promise<IDandiResponse> => {
                const searchParams = new URLSearchParams({
                    draft: String(params?.draft ?? false),
                    empty: String(params?.empty ?? false),
                    embargoed: String(params?.embargoed ?? false),
                    starred: String(params?.starred ?? false),
                });

                if (params?.page) {
                    searchParams.append('page', String(params.page));
                }

                const response = await axiosInstance.get<IDandiResponse>(
                    `https://api.dandiarchive.org/api/dandisets/?${searchParams.toString()}`
                );

                return response.data;
            },
            refetchOnWindowFocus: false,
            refetchOnMount: false,
        }),
    detail: (identifier?: string) =>
        queryOptions({
            queryKey: [...dandiQueries.dandisets(), 'detail', identifier],
            queryFn: async (): Promise<IDandiset | IDandiResponse> => {
                if (!identifier) {
                    // If no identifier provided, return all dandisets
                    const searchParams = new URLSearchParams({
                        draft: 'false',
                        empty: 'false',
                        embargoed: 'false',
                        starred: 'false',
                    });

                    const response = await axiosInstance.get<IDandiResponse>(
                        `https://api.dandiarchive.org/api/dandisets/?${searchParams.toString()}`
                    );

                    return response.data;
                }

                const response = await axiosInstance.get<IDandiset>(
                    `https://api.dandiarchive.org/api/dandisets/${identifier}/`
                );

                return response.data;
            },
        }),
    search: (
        query: string,
        params?: { draft?: boolean; empty?: boolean; embargoed?: boolean; starred?: boolean; page?: number }
    ) =>
        queryOptions({
            queryKey: [...dandiQueries.dandisets(), 'search', query, params],
            queryFn: async (): Promise<IDandiResponse> => {
                const searchParams = new URLSearchParams({
                    search: query,
                    draft: String(params?.draft ?? false),
                    empty: String(params?.empty ?? false),
                    embargoed: String(params?.embargoed ?? false),
                    starred: String(params?.starred ?? false),
                });

                if (params?.page) {
                    searchParams.append('page', String(params.page));
                }

                const response = await axiosInstance.get<IDandiResponse>(
                    `https://api.dandiarchive.org/api/dandisets/?${searchParams.toString()}`
                );

                return response.data;
            },
            enabled: !!query,
        }),
    versionDetails: (identifier: string, version: string) =>
        queryOptions({
            queryKey: [...dandiQueries.dandisets(), 'versionDetails', identifier, version],
            queryFn: async (): Promise<IDandiVersionDetails> => {
                const response = await axiosInstance.get<IDandiVersionDetails>(
                    `https://api.dandiarchive.org/api/dandisets/${identifier}/versions/${version}/`
                );
                return response.data;
            },
            enabled: !!identifier && !!version,
        }),
};
