import plainHttp from '@/lib/plainHttp';
import {
    IDandiAsset,
    IDandiAssetsPage,
    IDandiAssetsPageParams,
    IDandiAssetsResponse,
    IDandiResponse,
    IDandiset,
    IDandiVersionDetails,
    IDandiVersionListResponse,
} from '@/domains/dandi/Dandi.model';
import { keepPreviousData, queryOptions } from '@tanstack/react-query';

const EMBER_API_BASE = 'https://api-dandi.emberarchive.org';

export const emberQueries = {
    all: () => ['ember'],
    dandisets: () => [...emberQueries.all(), 'dandisets'],
    list: (params?: {
        draft?: boolean;
        empty?: boolean;
        embargoed?: boolean;
        starred?: boolean;
        page?: number;
        pageSize?: number;
        search?: string;
        ordering?: string;
    }) =>
        queryOptions({
            queryKey: [...emberQueries.dandisets(), 'list', params],
            queryFn: async ({ signal }): Promise<IDandiResponse> => {
                const searchParams = new URLSearchParams({
                    draft: String(params?.draft ?? true),
                    empty: String(params?.empty ?? false),
                    embargoed: String(params?.embargoed ?? false),
                    starred: String(params?.starred ?? false),
                    page_size: String(params?.pageSize ?? 20),
                });

                if (params?.search) searchParams.set('search', params.search);
                if (params?.ordering) searchParams.set('ordering', params.ordering);

                if (params?.page) {
                    searchParams.append('page', String(params.page));
                }

                const response = await plainHttp.get<IDandiResponse>(
                    `${EMBER_API_BASE}/api/dandisets/?${searchParams.toString()}`,
                    { signal }
                );

                return response.data;
            },
            refetchOnWindowFocus: false,
            staleTime: 5 * 60 * 1000,
            gcTime: 30 * 60 * 1000,
            placeholderData: keepPreviousData,
        }),
    detail: (identifier?: string, includeDraft: boolean = true) =>
        queryOptions({
            queryKey: [...emberQueries.dandisets(), 'detail', identifier, includeDraft],
            queryFn: async (): Promise<IDandiset> => {
                const searchParams = new URLSearchParams();
                if (includeDraft) {
                    searchParams.append('draft', 'true');
                }

                const url = searchParams.toString()
                    ? `${EMBER_API_BASE}/api/dandisets/${identifier}/?${searchParams.toString()}`
                    : `${EMBER_API_BASE}/api/dandisets/${identifier}/`;

                const response = await plainHttp.get<IDandiset>(url);

                return response.data;
            },
            enabled: !!identifier,
            refetchOnMount: false,
        }),
    search: (
        query: string,
        params?: { draft?: boolean; empty?: boolean; embargoed?: boolean; starred?: boolean; page?: number }
    ) =>
        queryOptions({
            queryKey: [...emberQueries.dandisets(), 'search', query, params],
            queryFn: async (): Promise<IDandiResponse> => {
                const searchParams = new URLSearchParams({
                    search: query,
                    draft: String(params?.draft ?? true),
                    empty: String(params?.empty ?? false),
                    embargoed: String(params?.embargoed ?? false),
                    starred: String(params?.starred ?? false),
                    page_size: '1000',
                });

                if (params?.page) {
                    searchParams.append('page', String(params.page));
                }

                const response = await plainHttp.get<IDandiResponse>(
                    `${EMBER_API_BASE}/api/dandisets/?${searchParams.toString()}`
                );

                return response.data;
            },
            enabled: !!query,
        }),
    versionDetails: (identifier: string, version: string) =>
        queryOptions({
            queryKey: [...emberQueries.dandisets(), 'versionDetails', identifier, version],
            queryFn: async (): Promise<IDandiVersionDetails> => {
                const response = await plainHttp.get<IDandiVersionDetails>(
                    `${EMBER_API_BASE}/api/dandisets/${identifier}/versions/${version}/`
                );
                return response.data;
            },
            enabled: !!identifier && !!version,
        }),
    versions: (identifier: string) =>
        queryOptions({
            queryKey: [...emberQueries.dandisets(), 'versions', identifier],
            queryFn: async (): Promise<IDandiVersionListResponse> => {
                const response = await plainHttp.get<IDandiVersionListResponse>(
                    `${EMBER_API_BASE}/api/dandisets/${identifier}/versions/?page_size=100`
                );
                return response.data;
            },
            enabled: !!identifier,
        }),
    assets: (identifier: string, version: string, params: IDandiAssetsPageParams) =>
        queryOptions({
            queryKey: [...emberQueries.dandisets(), 'assets', identifier, version, params],
            queryFn: async (): Promise<IDandiAssetsPage> => {
                const response = await plainHttp.get<IDandiAssetsResponse>(
                    `${EMBER_API_BASE}/api/dandisets/${identifier}/versions/${version}/assets/`,
                    {
                        params: {
                            page: params.page,
                            page_size: params.pageSize,
                            order: 'path',
                            ...(params.glob ? { glob: params.glob } : {}),
                        },
                    }
                );
                const page = response.data;
                const assets: IDandiAsset[] = [];
                for (const asset of page.results) {
                    const assetId = asset.asset_id || asset.identifier;
                    if (asset.path && assetId) {
                        assets.push({
                            asset_id: assetId,
                            path: asset.path,
                            size: asset.size,
                        });
                    }
                }
                return { assets, count: page.count, next: page.next };
            },
            enabled: !!identifier && !!version,
            placeholderData: keepPreviousData,
            refetchOnWindowFocus: false,
        }),
};
