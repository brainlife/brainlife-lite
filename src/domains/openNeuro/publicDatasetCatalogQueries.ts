import axiosInstance from '@/app/axios.config';
import { IDandiset } from '@/domains/dandi/Dandi.model';
import { queryOptions } from '@tanstack/react-query';
import plainHttp from '@/lib/plainHttp';
import { AxiosError } from 'axios';

export const PUBLIC_CATALOG_STALE_TIME = 5 * 60 * 1000;

interface CatalogPage<T> {
    count: number;
    next: string | null;
    results: T[];
}

async function fetchCatalogPage<T>(url: string): Promise<CatalogPage<T>> {
    for (let attempt = 0; ; attempt += 1) {
        try {
            return (await plainHttp.get<CatalogPage<T>>(url, { timeout: 30_000 })).data;
        } catch (error) {
            const failure = error as AxiosError;
            const status = failure.response?.status;
            const transient = status != null && [429, 502, 503, 504].includes(status);
            const timedOut = failure.code === 'ECONNABORTED' || failure.code === 'ETIMEDOUT';
            if (attempt >= 1 || (!transient && !timedOut)) throw error;
            const retryAfter: unknown = failure.response?.headers?.['retry-after'];
            let retryAfterMs = 0;
            if (retryAfter != null) {
                retryAfterMs = /^\d+$/.test(String(retryAfter))
                    ? Number(retryAfter) * 1000
                    : Date.parse(String(retryAfter)) - Date.now();
            }
            // Don't hammer an overloaded archive or hold a user indefinitely.
            // Longer server-requested pauses are left for an explicit Retry.
            if (retryAfterMs > 30_000) throw error;
            const delay = Math.max(2000 + Math.random() * 500, Number.isFinite(retryAfterMs) ? retryAfterMs : 0);
            await new Promise((resolve) => setTimeout(resolve, delay));
        }
    }
}

// A request page size is a transport detail, never a cap on the searchable catalog.
async function fetchCatalog<T extends { identifier: string }>(
    endpoint: string,
    filters: Record<string, string> = {}
): Promise<T[]> {
    const firstPage = new URL(endpoint);
    firstPage.search = new URLSearchParams({
        draft: 'true',
        empty: 'true',
        embargoed: 'false',
        // Smaller pages reduce per-request archive work and gateway timeouts.
        // We still follow every page and verify the full catalog count.
        page_size: '200',
        ordering: 'id',
        ...filters,
    }).toString();
    let next: URL | null = firstPage;
    let expectedCount = 0;
    const visited = new Set<string>();
    const records = new Map<string, T>();

    while (next) {
        if (next.origin !== firstPage.origin || next.pathname !== firstPage.pathname || visited.has(next.href)) {
            throw new Error('The archive returned an invalid catalog page. Please retry.');
        }
        visited.add(next.href);
        const page: CatalogPage<T> = await fetchCatalogPage<T>(next.href);
        if (!Array.isArray(page.results) || !Number.isInteger(page.count) || page.count < 0) {
            throw new Error('The archive returned an invalid catalog response. Please retry.');
        }
        for (const dataset of page.results) records.set(dataset.identifier, dataset);
        expectedCount = page.count;
        next = page.next ? new URL(page.next, next.href) : null;
    }

    // Never publish a truncated catalog as a complete source. A retry also handles
    // datasets being added or removed while we traverse the archive's pages.
    if (records.size !== expectedCount) {
        throw new Error('The catalog changed or could not be loaded completely. Please retry.');
    }
    return [...records.values()];
}

// A separate query keeps the slower asset index off the catalog's critical path.
async function fetchNwbDatasetIds(endpoint: string): Promise<string[]> {
    const datasets = await fetchCatalog<{ identifier: string; asset_counts: { file_type: number } }>(
        `${endpoint}search/`,
        { file_type: 'application/x-nwb' }
    );
    if (datasets.some((dataset) => !(dataset.asset_counts?.file_type > 0))) {
        throw new Error('The archive did not return valid NWB datatype matches. Please retry.');
    }
    return datasets.map((dataset) => dataset.identifier);
}

const cacheOptions = {
    staleTime: PUBLIC_CATALOG_STALE_TIME,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
} as const;

// These bounded, shared metadata requests deliberately do not consume Query's
// abort signal. They finish into the cache across navigation and StrictMode's
// development remount, instead of being aborted and immediately downloaded again.
export const publicDatasetCatalogQueries = {
    datatypeNames: () =>
        queryOptions({
            ...cacheOptions,
            queryKey: ['public-datasets', 'datatype-names'],
            queryFn: async () => {
                const response = await axiosInstance.get<{ datatypes: { _id: string; name: string }[] }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}datatype`,
                    { params: { find: {}, select: 'name', limit: 1000 }, timeout: 30_000 }
                );
                return response.data.datatypes;
            },
        }),
    nwb: (source: 'dandi' | 'ember') =>
        queryOptions({
            ...cacheOptions,
            retry: false, // Transient failures retry only the failed page.
            queryKey: [source, 'complete-public-catalog', 'nwb-dataset-ids'],
            queryFn: () =>
                fetchNwbDatasetIds(
                    source === 'dandi'
                        ? 'https://api.dandiarchive.org/api/dandisets/'
                        : 'https://api-dandi.emberarchive.org/api/dandisets/'
                ),
        }),
    dandi: () =>
        queryOptions({
            ...cacheOptions,
            retry: false,
            queryKey: ['dandi', 'dandisets', 'complete-public-catalog'],
            queryFn: () => fetchCatalog<IDandiset>('https://api.dandiarchive.org/api/dandisets/'),
        }),
    ember: () =>
        queryOptions({
            ...cacheOptions,
            retry: false,
            queryKey: ['ember', 'datasets', 'complete-public-catalog'],
            queryFn: () => fetchCatalog<IDandiset>('https://api-dandi.emberarchive.org/api/dandisets/'),
        }),
};
