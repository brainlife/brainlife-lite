import { QueryClient, QueryObserver } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { CatalogStorage, startPublicCatalogCache } from './publicDatasetCache';

const key = ['dandi', 'dandisets', 'complete-public-catalog'];
const data = [{ identifier: '000001', draft_version: { name: 'Saved dataset' } }];
function storage(read: CatalogStorage['read'] = async () => undefined): CatalogStorage {
    return { read: vi.fn(read), write: vi.fn(async () => {}) };
}

describe('persistent public catalog cache', () => {
    it.each([60_000, 10 * 60_000])(
        'only refetches a restored snapshot when its age (%i ms) exceeds freshness',
        async (age) => {
            const client = new QueryClient();
            const cache = startPublicCatalogCache(
                client,
                storage(async (id) =>
                    id.endsWith(JSON.stringify(key)) ? { data, updatedAt: Date.now() - age } : undefined
                )
            );
            await cache.restored;
            const fetch = vi.fn(async () => data);
            const observer = new QueryObserver(client, { queryKey: key, queryFn: fetch, staleTime: 5 * 60_000 });
            const unsubscribe = observer.subscribe(() => {});
            expect(fetch).toHaveBeenCalledTimes(age < 5 * 60_000 ? 0 : 1);
            if (age >= 5 * 60_000) await client.fetchQuery({ queryKey: key, queryFn: fetch });
            unsubscribe();
            cache.stop();
            client.clear();
        }
    );

    it('restores recent snapshots with their original freshness timestamp', async () => {
        const client = new QueryClient();
        const updatedAt = Date.now() - 60_000;
        const disk = storage(async (id) => (id.endsWith(JSON.stringify(key)) ? { data, updatedAt } : undefined));
        const cache = startPublicCatalogCache(client, disk);
        await cache.restored;
        expect(client.getQueryData(key)).toEqual(data);
        expect(client.getQueryState(key)).toMatchObject({ dataUpdatedAt: updatedAt, isInvalidated: false });
        expect(disk.write).not.toHaveBeenCalled();
        cache.stop();
        client.clear();
    });
    it('hydrates while a request is pending without cancelling or duplicating it', async () => {
        const client = new QueryClient();
        let finish!: (value: typeof data) => void;
        const fetch = vi.fn(
            () =>
                new Promise<typeof data>((resolve) => {
                    finish = resolve;
                })
        );
        const observer = new QueryObserver(client, { queryKey: key, queryFn: fetch });
        const unsubscribe = observer.subscribe(() => {});
        const cache = startPublicCatalogCache(
            client,
            storage(async (id) =>
                id.endsWith(JSON.stringify(key)) ? { data, updatedAt: Date.now() - 1000 } : undefined
            )
        );
        await cache.restored;
        expect(client.getQueryData(key)).toEqual(data);
        expect(client.getQueryState(key)?.fetchStatus).toBe('fetching');
        expect(fetch).toHaveBeenCalledTimes(1);
        const fresh = [{ identifier: '000002', draft_version: { name: 'Fresh dataset' } }];
        finish(fresh);
        await client.fetchQuery({ queryKey: key, queryFn: fetch });
        expect(client.getQueryData(key)).toEqual(fresh);
        unsubscribe();
        cache.stop();
        client.clear();
    });
    it('persists only successful allowlisted public queries', async () => {
        const client = new QueryClient();
        const disk = storage();
        const cache = startPublicCatalogCache(client, disk);
        await cache.restored;
        await client.fetchQuery({ queryKey: ['projects'], queryFn: async () => [{ private: true }] });
        await client.fetchQuery({ queryKey: key, queryFn: async () => data });
        expect(disk.write).toHaveBeenCalledTimes(1);
        expect(disk.write).toHaveBeenCalledWith(
            expect.stringContaining(JSON.stringify(key)),
            expect.objectContaining({ data })
        );
        cache.stop();
        client.clear();
    });
    it('ignores expired and malformed data and never replaces newer in-memory data', async () => {
        for (const snapshot of [
            { data, updatedAt: Date.now() - 25 * 60 * 60 * 1000 },
            { data: [null], updatedAt: Date.now() },
            { data, updatedAt: Date.now() + 60_000 },
            { data, updatedAt: 'yesterday' },
            { updatedAt: Date.now() },
            'not a snapshot',
            null,
        ]) {
            const client = new QueryClient();
            const cache = startPublicCatalogCache(
                client,
                storage(async () => snapshot)
            );
            await cache.restored;
            expect(client.getQueryData(key)).toBeUndefined();
            cache.stop();
            client.clear();
        }
        const client = new QueryClient();
        client.setQueryData(key, []);
        const cache = startPublicCatalogCache(
            client,
            storage(async () => ({ data, updatedAt: Date.now() }))
        );
        await cache.restored;
        expect(client.getQueryData(key)).toEqual([]);
        cache.stop();
        client.clear();
    });
    it.each([
        [['ember', 'datasets', 'complete-public-catalog'], [{ identifier: 'a' }], [{ identifier: 1 }]],
        [['bossDB', 'collections', 'catalog'], { bloss18: { id: 'a' } }, { bloss18: null }],
        [['collections'], [{ _id: 'a' }], ['a']],
        [['public-datasets', 'datatype-names'], [{ _id: 'a', name: 'dwi' }], [{ _id: 'a' }]],
    ])('restores %j only when every entry has its text fields', async (queryKey, valid, malformed) => {
        const restore = async (stored: unknown) => {
            const client = new QueryClient();
            const cache = startPublicCatalogCache(
                client,
                storage(async (id) =>
                    id.endsWith(JSON.stringify(queryKey)) ? { data: stored, updatedAt: Date.now() } : undefined
                )
            );
            await cache.restored;
            const restored = client.getQueryData(queryKey);
            cache.stop();
            client.clear();
            return restored;
        };
        expect(await restore(valid)).toEqual(valid);
        expect(await restore(malformed)).toBeUndefined();
    });
    it('tolerates unavailable storage without affecting live fetches', async () => {
        const client = new QueryClient();
        const disk = storage(async () => {
            throw new Error('Storage denied');
        });
        vi.mocked(disk.write).mockRejectedValue(new Error('Quota exceeded'));
        const cache = startPublicCatalogCache(client, disk);
        await cache.restored;
        await expect(client.fetchQuery({ queryKey: key, queryFn: async () => data })).resolves.toEqual(data);
        cache.stop();
        client.clear();
    });
});

it('persists and restores compact BossDB channel counts', async () => {
    const countsKey = ['bossDB', 'channel-counts'];
    const counts = { bloss18: 3 };
    const client = new QueryClient();
    const disk = storage();
    const cache = startPublicCatalogCache(client, disk);
    await cache.restored;
    await client.fetchQuery({ queryKey: countsKey, queryFn: async () => counts });
    expect(disk.write).toHaveBeenCalledWith(expect.stringContaining(JSON.stringify(countsKey)), {
        data: counts,
        updatedAt: expect.any(Number),
    });
    cache.stop();
    client.clear();
    const restored = startPublicCatalogCache(
        client,
        storage(async (id) =>
            id.endsWith(JSON.stringify(countsKey)) ? { data: counts, updatedAt: Date.now() } : undefined
        )
    );
    await restored.restored;
    expect(client.getQueryData(countsKey)).toEqual(counts);
    restored.stop();
    client.clear();
});
