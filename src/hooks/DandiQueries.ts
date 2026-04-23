import axiosInstance from '@/axios.config';
import { IDandiResponse, IDandiset, IDandiVersionDetails, IDandiVersionListResponse } from '@/models/Dandi.model';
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
                    page_size: '1000', // Increase page size to get more results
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
    detail: (identifier?: string, includeDraft: boolean = true) =>
        queryOptions({
            queryKey: [...dandiQueries.dandisets(), 'detail', identifier, includeDraft],
            queryFn: async (): Promise<IDandiset | IDandiResponse> => {
                if (!identifier) {
                    // If no identifier provided, return all dandisets including drafts
                    const searchParams = new URLSearchParams({
                        draft: 'true', // Include draft versions
                        empty: 'false',
                        embargoed: 'false',
                        starred: 'false',
                        page_size: '1000', // Increase page size to get more results
                    });

                    const response = await axiosInstance.get<IDandiResponse>(
                        `https://api.dandiarchive.org/api/dandisets/?${searchParams.toString()}`
                    );

                    return response.data;
                }

                // For specific identifier, add draft parameter if requested
                const searchParams = new URLSearchParams();
                if (includeDraft) {
                    searchParams.append('draft', 'true');
                }

                const url = searchParams.toString()
                    ? `https://api.dandiarchive.org/api/dandisets/${identifier}/?${searchParams.toString()}`
                    : `https://api.dandiarchive.org/api/dandisets/${identifier}/`;

                const response = await axiosInstance.get<IDandiset>(url);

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
                    page_size: '1000', // Increase page size to get more results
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
    versions: (identifier: string) =>
        queryOptions({
            queryKey: [...dandiQueries.dandisets(), 'versions', identifier],
            queryFn: async (): Promise<IDandiVersionListResponse> => {
                const response = await axiosInstance.get<IDandiVersionListResponse>(
                    `https://api.dandiarchive.org/api/dandisets/${identifier}/versions/?page_size=100`
                );
                return response.data;
            },
            enabled: !!identifier,
        }),
};
