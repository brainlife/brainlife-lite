import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { ReactNode } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { publicDatasetCatalogQueries } from '../publicDatasetCatalog.queries';
import { bossDBQueries } from '@/hooks/bossDBQueries';
import useGetPublicDatasets from './useGetPublicDatasets';
import { PublicCatalogCacheReadyContext } from '../publicDatasetCache';

afterEach(cleanup);

function seedCatalogs() {
    const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } });
    client.setQueryData<unknown>(publicDatasetCatalogQueries.dandi().queryKey, [
        { identifier: '000001', draft_version: { name: 'Neural recordings' } },
        { identifier: '000002', draft_version: { name: 'ZIP MP4 TXT supporting files' } },
    ]);
    client.setQueryData(publicDatasetCatalogQueries.ember().queryKey, []);
    client.setQueryData(publicDatasetCatalogQueries.nwb('ember').queryKey, []);
    client.setQueryData(bossDBQueries.list().queryKey, {});
    client.setQueryData(['collections'], []);
    client.setQueryData(publicDatasetCatalogQueries.datatypeNames().queryKey, []);
    return client;
}

describe('public dataset source metadata', () => {
    it('waits for snapshot restoration and reuses fresh catalogs without network requests', () => {
        const client = new QueryClient();
        let ready = false;
        const wrapper = ({ children }: { children: ReactNode }) => (
            <QueryClientProvider client={client}>
                <PublicCatalogCacheReadyContext.Provider value={ready}>
                    {children}
                </PublicCatalogCacheReadyContext.Provider>
            </QueryClientProvider>
        );
        const { result, rerender, unmount } = renderHook(() => useGetPublicDatasets(), { wrapper });
        expect(result.current.isLoading).toBe(true);
        expect(client.isFetching()).toBe(0);
        client.setQueryData(publicDatasetCatalogQueries.dandi().queryKey, []);
        client.setQueryData(publicDatasetCatalogQueries.ember().queryKey, []);
        client.setQueryData(publicDatasetCatalogQueries.nwb('dandi').queryKey, []);
        client.setQueryData(publicDatasetCatalogQueries.nwb('ember').queryKey, []);
        client.setQueryData(publicDatasetCatalogQueries.datatypeNames().queryKey, []);
        client.setQueryData(bossDBQueries.list().queryKey, {});
        client.setQueryData(['collections'], []);
        ready = true;
        rerender();
        expect(client.isFetching()).toBe(0);
        expect(result.current.isLoading).toBe(false);
        unmount();
        client.clear();
    });

    it('shows full catalogs while NWB loads and marks datatype-dependent counts as pending', async () => {
        const client = seedCatalogs();
        let finish!: (ids: string[]) => void;
        const pending = client.fetchQuery({
            ...publicDatasetCatalogQueries.nwb('dandi'),
            queryFn: () =>
                new Promise<string[]>((resolve) => {
                    finish = resolve;
                }),
        });
        const wrapper = ({ children }: { children: ReactNode }) => (
            <QueryClientProvider client={client}>{children}</QueryClientProvider>
        );
        const { result, rerender, unmount } = renderHook(
            ({ requireDatatypes }) => useGetPublicDatasets({ requireDatatypes }),
            { wrapper, initialProps: { requireDatatypes: false } }
        );
        expect(result.current.data).toHaveLength(2);
        expect(result.current.isLoading).toBe(false);
        expect(result.current.isFetching).toBe(true);
        expect(result.current.loadingDatatypeSources).toEqual(['dandi']);
        rerender({ requireDatatypes: true });
        expect(result.current.loadingSources).toEqual(['dandi']);
        expect(result.current.isLoading).toBe(true);
        await act(async () => {
            finish(['000001']);
            await pending;
        });
        await waitFor(() => expect(result.current.isLoading).toBe(false));
        expect(result.current.data.find(({ id }) => id === '000001')?.datatypes).toEqual(['neuro/nwb']);
        expect(result.current.data.find(({ id }) => id === '000002')?.datatypes).toEqual([]);
        unmount();
        client.clear();
    });

    it('keeps catalog results when NWB fails and reports incomplete datatype-dependent counts', async () => {
        const client = seedCatalogs();
        let fail!: (error: Error) => void;
        const pending = client
            .fetchQuery({
                ...publicDatasetCatalogQueries.nwb('dandi'),
                retry: false,
                queryFn: () =>
                    new Promise<string[]>((_, reject) => {
                        fail = reject;
                    }),
            })
            .catch(() => undefined);
        const wrapper = ({ children }: { children: ReactNode }) => (
            <QueryClientProvider client={client}>{children}</QueryClientProvider>
        );
        const { result, rerender, unmount } = renderHook(
            ({ requireDatatypes }) => useGetPublicDatasets({ requireDatatypes }),
            { wrapper, initialProps: { requireDatatypes: false } }
        );
        await act(async () => {
            fail(new Error('Index unavailable'));
            await pending;
        });
        await waitFor(() => expect(result.current.failedDatatypeSources).toEqual(['dandi']));
        expect(result.current.data).toHaveLength(2);
        expect(result.current.failedSources).toEqual([]);
        rerender({ requireDatatypes: true });
        expect(result.current.failedSources).toEqual(['dandi']);
        expect(result.current.hasPartialError).toBe(true);
        expect(result.current.data).toHaveLength(2);
        unmount();
        client.clear();
    });

    it('uses reported metadata, preserves zero counts, and leaves unavailable fields unknown', () => {
        const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } });
        client.setQueryData<unknown>(publicDatasetCatalogQueries.datatypeNames().queryKey, [
            { _id: '58c33bcee13a50849b25879a', name: 'neuro/anat/t1w' },
        ]);
        client.setQueryData(publicDatasetCatalogQueries.nwb('dandi').queryKey, []);
        client.setQueryData(publicDatasetCatalogQueries.nwb('ember').queryKey, []);
        const version = { name: 'Archive dataset', asset_count: 0, size: 0 };
        client.setQueryData<unknown>(publicDatasetCatalogQueries.dandi().queryKey, [
            { identifier: '000001', draft_version: version },
        ]);
        client.setQueryData<unknown>(publicDatasetCatalogQueries.ember().queryKey, [
            { identifier: '000002', draft_version: version },
        ]);
        client.setQueryData<unknown>(bossDBQueries.list().queryKey, {
            microscopy: { id: 'microscopy', name: 'Microscopy', dataTypes: ['volumetric'] },
        });
        client.setQueryData<unknown>(
            ['collections'],
            [
                {
                    _id: 'library',
                    path: 'OpenNeuro/ds000001',
                    stats: {
                        subjects: 0,
                        sessions: 2,
                        datatypes: { bold: 3, '58c33bcee13a50849b25879a': 1, '000000000000000000000000': 1 },
                    },
                },
            ]
        );
        const wrapper = ({ children }: { children: ReactNode }) => (
            <QueryClientProvider client={client}>{children}</QueryClientProvider>
        );
        const { result, unmount } = renderHook(() => useGetPublicDatasets(), { wrapper });
        for (const source of ['dandi', 'ember']) {
            const dataset = result.current.data.find((item) => item.source === source)!;
            expect(dataset.subjects).toBeUndefined();
            expect(dataset.sessions).toBeUndefined();
            expect(dataset.datatypes).toEqual([]);
            expect(dataset.metaPrimary).toBe('0 assets · 0 B');
        }
        expect(result.current.data.find((item) => item.source === 'bossdb')?.datatypes).toEqual(['volumetric']);
        expect(result.current.data.find((item) => item.source === 'collections')).toMatchObject({
            sourceLabel: 'Dataset Library',
            subjects: 0,
            sessions: 2,
            datatypes: ['bold', 'neuro/anat/t1w'],
        });
        unmount();
        client.clear();
    });
    it('retains more than 20 datasets from every source and groups library versions numerically', () => {
        const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } });
        const archives = Array.from({ length: 25 }, (_, index) => ({
            identifier: String(index),
            draft_version: { name: `Dataset ${index}` },
        }));
        client.setQueryData(publicDatasetCatalogQueries.nwb('dandi').queryKey, ['24']);
        client.setQueryData(publicDatasetCatalogQueries.nwb('ember').queryKey, ['24']);
        client.setQueryData<unknown>(publicDatasetCatalogQueries.dandi().queryKey, archives);
        client.setQueryData<unknown>(publicDatasetCatalogQueries.ember().queryKey, archives);
        client.setQueryData<unknown>(publicDatasetCatalogQueries.datatypeNames().queryKey, []);
        client.setQueryData<unknown>(
            bossDBQueries.list().queryKey,
            Object.fromEntries(
                archives.map(({ identifier }) => [identifier, { id: identifier, name: `Collection ${identifier}` }])
            )
        );
        const collections = archives.map(({ identifier }) => ({
            _id: identifier,
            path: `OpenNeuro/ds${identifier}/1.9.0`,
            version: '1.9.0',
        }));
        client.setQueryData<unknown>(
            ['collections'],
            [...collections, { _id: 'newest', path: 'OpenNeuro/ds0/1.10.0', version: '1.10.0' }]
        );
        const wrapper = ({ children }: { children: ReactNode }) => (
            <QueryClientProvider client={client}>{children}</QueryClientProvider>
        );
        const { result, unmount } = renderHook(() => useGetPublicDatasets(), { wrapper });
        for (const source of ['dandi', 'ember', 'bossdb', 'collections']) {
            expect(result.current.data.filter((dataset) => dataset.source === source)).toHaveLength(25);
            expect(
                result.current.data.find((dataset) => dataset.source === source && dataset.id === '24')
            ).toBeDefined();
        }
        expect(result.current.data.find((dataset) => dataset.key === 'collections:newest')).toBeDefined();
        expect(result.current.data.find((dataset) => dataset.key === 'collections:0')).toBeUndefined();
        for (const source of ['dandi', 'ember']) {
            expect(result.current.data.find((dataset) => dataset.key === `${source}:24`)?.datatypes).toEqual([
                'neuro/nwb',
            ]);
        }
        unmount();
        client.clear();
    });
});
