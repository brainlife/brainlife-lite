import { QueryClient, QueryObserver } from '@tanstack/react-query';
import plainHttp from '@/lib/plainHttp';
import axiosInstance from '@/app/axios.config';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { publicDatasetCatalogQueries } from './publicDatasetCatalogQueries';

vi.mock('@/lib/plainHttp', () => ({ default: { get: vi.fn() } }));
vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
const catalogRequest = vi.fn();
const nwbRequest = vi.fn();
beforeEach(() => {
    catalogRequest.mockReset();
    nwbRequest.mockReset().mockResolvedValue({ data: { count: 0, next: null, results: [] } });
    vi.mocked(plainHttp.get)
        .mockReset()
        .mockImplementation((url, options) =>
            new URL(url).pathname.endsWith('/search/') ? nwbRequest(url, options) : catalogRequest(url, options)
        );
});
const records = Array.from({ length: 31 }, (_, index) => ({ identifier: String(index), name: `Dataset ${index}` }));
afterEach(() => {
    vi.useRealTimers();
});

describe('datatype names', () => {
    it('reads the warehouse datatype list through the shared client, not the plain client', async () => {
        vi.mocked(axiosInstance.get).mockResolvedValue({ data: { datatypes: [{ _id: '1', name: 'neuro/nwb' }] } });
        const client = new QueryClient();
        expect(await client.fetchQuery(publicDatasetCatalogQueries.datatypeNames())).toEqual([
            { _id: '1', name: 'neuro/nwb' },
        ]);
        expect(axiosInstance.get).toHaveBeenCalledWith(expect.stringMatching(/datatype$/), {
            params: { find: {}, select: 'name', limit: 1000 },
            timeout: 30_000,
        });
        expect(plainHttp.get).not.toHaveBeenCalled();
        client.clear();
    });
});

describe('complete public catalogs', () => {
    it('retries a transient failure on the current page without downloading earlier pages again', async () => {
        vi.useFakeTimers();
        const client = new QueryClient();
        catalogRequest
            .mockResolvedValueOnce({ data: { count: 31, next: '?page=2', results: records.slice(0, 20) } })
            .mockRejectedValueOnce({ response: { status: 503, headers: { 'retry-after': '3' } } })
            .mockResolvedValueOnce({ data: { count: 31, next: null, results: records.slice(20) } });
        const request = client.fetchQuery(publicDatasetCatalogQueries.dandi());
        await vi.advanceTimersByTimeAsync(2999);
        expect(catalogRequest).toHaveBeenCalledTimes(2);
        await vi.advanceTimersByTimeAsync(1);
        expect(await request).toHaveLength(31);
        expect(catalogRequest).toHaveBeenCalledTimes(3);
        expect(catalogRequest.mock.calls[1][0]).toBe(catalogRequest.mock.calls[2][0]);
        expect(new URL(catalogRequest.mock.calls[0][0]).searchParams.get('page_size')).toBe('200');
        client.clear();
    });

    it('bounds automatic retries and retains cached results when the archive stays unavailable', async () => {
        vi.useFakeTimers();
        const client = new QueryClient();
        const options = { ...publicDatasetCatalogQueries.dandi(), staleTime: 0 };
        client.setQueryData<unknown>(options.queryKey, records);
        const failure = { response: { status: 503 } };
        catalogRequest.mockRejectedValue(failure);
        const request = client.fetchQuery(options).catch((error) => error);
        await vi.advanceTimersByTimeAsync(2500);
        expect(await request).toBe(failure);
        expect(catalogRequest).toHaveBeenCalledTimes(2);
        expect(client.getQueryData(options.queryKey)).toEqual(records);
        client.clear();
    });

    it('does not automatically retry permanent failures or long server cooldowns', async () => {
        const client = new QueryClient();
        for (const response of [{ status: 400 }, { status: 503, headers: { 'retry-after': '120' } }]) {
            catalogRequest.mockClear().mockRejectedValue({ response });
            await expect(client.fetchQuery(publicDatasetCatalogQueries.dandi())).rejects.toEqual({ response });
            expect(catalogRequest).toHaveBeenCalledTimes(1);
        }
        client.clear();
    });

    it('does not restart an in-flight catalog on unmount/remount', async () => {
        const client = new QueryClient();
        let finish!: (response: unknown) => void;
        catalogRequest.mockReturnValue(
            new Promise((resolve) => {
                finish = resolve;
            })
        );
        const observer = new QueryObserver(client, publicDatasetCatalogQueries.dandi());
        const unsubscribe = observer.subscribe(() => {});
        unsubscribe();
        const unsubscribeAgain = observer.subscribe(() => {});
        expect(catalogRequest).toHaveBeenCalledTimes(1);
        expect(catalogRequest.mock.calls[0][1].signal).toBeUndefined();
        finish({ data: { count: 31, next: null, results: records } });
        const result = await client.fetchQuery(publicDatasetCatalogQueries.dandi());
        expect(result).toHaveLength(31);
        unsubscribeAgain();
        client.clear();
    });

    it('returns the complete catalog without requesting or waiting for datatype metadata', async () => {
        const client = new QueryClient();
        catalogRequest.mockResolvedValue({ data: { count: 31, next: null, results: records } });
        const result = await client.fetchQuery(publicDatasetCatalogQueries.dandi());
        expect(result).toHaveLength(31);
        expect(nwbRequest).not.toHaveBeenCalled();
        client.clear();
    });

    it.each(['dandi', 'ember'] as const)(
        'loads NWB matches in %s independently, across every index page',
        async (source) => {
            const client = new QueryClient();
            const datasets = [
                { identifier: 'nwb', name: 'Neural recordings' },
                { identifier: 'mixed', name: 'Recordings and supporting files' },
                { identifier: 'other', name: 'ZIP, MP4, TXT, and NWB documentation' },
                { identifier: 'empty', name: 'Empty dataset' },
            ];
            catalogRequest.mockResolvedValue({ data: { count: 4, next: null, results: datasets } });
            nwbRequest
                .mockResolvedValueOnce({
                    data: {
                        count: 2,
                        next: '?file_type=application%2Fx-nwb&page=2',
                        results: [{ identifier: 'nwb', asset_counts: { file_type: 3 } }],
                    },
                })
                .mockResolvedValueOnce({
                    data: {
                        count: 2,
                        next: null,
                        results: [{ identifier: 'mixed', asset_counts: { file_type: 1 } }],
                    },
                });
            const result = await client.fetchQuery({ ...publicDatasetCatalogQueries.nwb(source), retry: false });
            expect(result).toEqual(['nwb', 'mixed']);
            expect(catalogRequest).not.toHaveBeenCalled();
            expect(new URL(nwbRequest.mock.calls[0][0]).searchParams.get('file_type')).toBe('application/x-nwb');
            expect(nwbRequest).toHaveBeenCalledTimes(2);
            client.clear();
        }
    );

    it('does not silently omit NWB when the datatype index fails', async () => {
        const client = new QueryClient();
        const options = { ...publicDatasetCatalogQueries.nwb('ember'), retry: false };
        catalogRequest.mockResolvedValue({ data: { count: 31, next: null, results: records } });
        nwbRequest.mockRejectedValue(new Error('Index unavailable'));
        await expect(client.fetchQuery(options)).rejects.toThrow('Index unavailable');
        expect(client.getQueryData(options.queryKey)).toBeUndefined();
        client.clear();
    });

    it('rejects unfiltered responses instead of labeling every dataset NWB', async () => {
        const client = new QueryClient();
        catalogRequest.mockResolvedValue({ data: { count: 31, next: null, results: records } });
        nwbRequest.mockResolvedValue({ data: { count: 31, next: null, results: records } });
        await expect(client.fetchQuery({ ...publicDatasetCatalogQueries.nwb('dandi'), retry: false })).rejects.toThrow(
            'valid NWB datatype matches'
        );
        client.clear();
    });

    it.each(['dandi', 'ember'] as const)(
        'follows every %s page and caches the whole catalog, including records beyond 20',
        async (source) => {
            const client = new QueryClient();
            const fetch = () =>
                source === 'dandi'
                    ? client.fetchQuery({ ...publicDatasetCatalogQueries.dandi(), retry: false })
                    : client.fetchQuery({ ...publicDatasetCatalogQueries.ember(), retry: false });
            catalogRequest
                .mockResolvedValueOnce({ data: { count: 31, next: '?page=2', results: records.slice(0, 20) } })
                .mockResolvedValueOnce({ data: { count: 31, next: null, results: records.slice(20) } });
            const result = await fetch();
            expect(result).toHaveLength(31);
            expect(result[30].identifier).toBe('30');
            const firstUrl = new URL(vi.mocked(plainHttp.get).mock.calls[0][0]);
            expect(firstUrl.searchParams.get('draft')).toBe('true');
            expect(firstUrl.searchParams.get('empty')).toBe('true');
            expect(firstUrl.searchParams.get('embargoed')).toBe('false');
            expect(firstUrl.searchParams.get('ordering')).toBe('id');
            expect(catalogRequest).toHaveBeenLastCalledWith(
                `${firstUrl.origin}${firstUrl.pathname}?page=2`,
                expect.objectContaining({ timeout: 30_000 })
            );
            await fetch();
            expect(catalogRequest).toHaveBeenCalledTimes(2);
            client.clear();
        }
    );

    it('does not cache a partial catalog when a later page fails', async () => {
        const client = new QueryClient();
        const options = { ...publicDatasetCatalogQueries.dandi(), retry: false };
        catalogRequest
            .mockResolvedValueOnce({ data: { count: 31, next: '?page=2', results: records.slice(0, 20) } })
            .mockRejectedValueOnce(new Error('Archive unavailable'));
        await expect(client.fetchQuery(options)).rejects.toThrow('Archive unavailable');
        expect(client.getQueryData(options.queryKey)).toBeUndefined();
        client.clear();
    });

    it('rejects truncated or shifting catalogs instead of publishing an inaccurate count', async () => {
        const client = new QueryClient();
        catalogRequest.mockResolvedValue({ data: { count: 31, next: null, results: records.slice(0, 20) } });
        await expect(client.fetchQuery({ ...publicDatasetCatalogQueries.ember(), retry: false })).rejects.toThrow(
            'could not be loaded completely'
        );
        client.clear();
    });

    it('stops repeated pagination links instead of looping indefinitely', async () => {
        const client = new QueryClient();
        catalogRequest.mockResolvedValue({ data: { count: 31, next: '?page=2', results: records.slice(0, 20) } });
        await expect(client.fetchQuery({ ...publicDatasetCatalogQueries.dandi(), retry: false })).rejects.toThrow(
            'invalid catalog page'
        );
        expect(catalogRequest).toHaveBeenCalledTimes(2);
        client.clear();
    });
});
