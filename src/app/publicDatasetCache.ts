import { QueryClient, QueryKey } from '@tanstack/react-query';
import { createContext } from 'react';

// Standalone consumers can fetch immediately; the app first restores snapshots.
export const PublicCatalogCacheReadyContext = createContext(true);

// An explicit allowlist: never persist project, account, auth, or arbitrary queries.
const PUBLIC_KEYS: QueryKey[] = [
    ['dandi', 'dandisets', 'complete-public-catalog'],
    ['ember', 'datasets', 'complete-public-catalog'],
    ['dandi', 'complete-public-catalog', 'nwb-dataset-ids'],
    ['ember', 'complete-public-catalog', 'nwb-dataset-ids'],
    ['bossDB', 'collections', 'catalog'],
    ['bossDB', 'channel-counts'],
    ['collections'],
    ['openneuro', 'snapshot-sizes-v2'],
    ['public-datasets', 'datatype-names'],
];
const MAX_AGE = 24 * 60 * 60 * 1000;
const namespace = `v1:${import.meta.env.VITE_WAREHOUSE_API_URL}:`;
type CatalogSnapshot = { data: unknown; updatedAt: number };
export interface CatalogStorage {
    /** Whatever is stored under the key; check it with isCatalogSnapshot before use. */
    read(key: string): Promise<unknown>;
    write(key: string, snapshot: CatalogSnapshot): Promise<void>;
}

// IndexedDB keeps the few MB of metadata off localStorage's synchronous path.
const indexedDBStorage: CatalogStorage = {
    async read(key) {
        return transact<unknown>('readonly', (store) => store.get(key));
    },
    async write(key, snapshot) {
        await transact('readwrite', (store) => store.put(snapshot, key));
    },
};

function transact<T>(mode: IDBTransactionMode, request: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
    return new Promise((resolve, reject) => {
        const open = indexedDB.open('brainlife-public-catalogs', 1);
        open.onupgradeneeded = () => open.result.createObjectStore('catalogs');
        open.onerror = () => reject(open.error);
        open.onblocked = () => reject(new Error('Catalog cache is unavailable'));
        open.onsuccess = () => {
            const db = open.result;
            db.onversionchange = () => db.close();
            try {
                const transaction = db.transaction('catalogs', mode);
                const result = request(transaction.objectStore('catalogs'));
                transaction.oncomplete = () => {
                    db.close();
                    resolve(result.result);
                };
                transaction.onerror = transaction.onabort = () => {
                    db.close();
                    reject(transaction.error);
                };
            } catch (error) {
                db.close();
                reject(error);
            }
        };
    });
}

function isCatalogSnapshot(value: unknown): value is CatalogSnapshot {
    return (
        typeof value === 'object' &&
        value !== null &&
        'data' in value &&
        'updatedAt' in value &&
        Number.isFinite(value.updatedAt)
    );
}

function hasTextFields(entry: unknown, ...fields: string[]) {
    return (
        typeof entry === 'object' &&
        entry !== null &&
        fields.every((field) => typeof (entry as Record<string, unknown>)[field] === 'string')
    );
}

function validData(key: QueryKey, data: unknown) {
    if ((key[0] === 'bossDB' && key[1] === 'channel-counts') || key[0] === 'openneuro')
        return (
            !!data &&
            typeof data === 'object' &&
            !Array.isArray(data) &&
            Object.values(data).every((count) => Number.isInteger(count) && count >= 0)
        );
    if (key[0] === 'bossDB')
        return (
            !!data &&
            typeof data === 'object' &&
            !Array.isArray(data) &&
            Object.values(data).every((entry) => hasTextFields(entry, 'id'))
        );
    if (!Array.isArray(data)) return false;
    if (key[2] === 'nwb-dataset-ids') return data.every((id) => typeof id === 'string');
    if (key[0] === 'dandi' || key[0] === 'ember') return data.every((entry) => hasTextFields(entry, 'identifier'));
    if (key[0] === 'collections') return data.every((entry) => hasTextFields(entry, '_id'));
    return data.every((entry) => hasTextFields(entry, '_id', 'name'));
}

export function startPublicCatalogCache(client: QueryClient, storage: CatalogStorage = indexedDBStorage) {
    const allowed = new Map(PUBLIC_KEYS.map((key) => [JSON.stringify(key), key]));
    let active = true;
    const unsubscribe = client.getQueryCache().subscribe((event) => {
        if (event.type !== 'updated' || event.action.type !== 'success' || event.action.manual) return;
        const queryKey = event.query.queryKey as QueryKey;
        const key = JSON.stringify(queryKey);
        if (!allowed.has(key)) return;
        const { dataUpdatedAt } = event.query.state;
        const data = event.query.state.data as unknown;
        // Only the datatype ID/name mapping is needed; omit other catalog fields.
        const persisted =
            queryKey[0] === 'public-datasets' && Array.isArray(data)
                ? (data as { _id: string; name: string }[]).map(({ _id, name }) => ({ _id, name }))
                : data;
        if (!validData(queryKey, persisted)) return;
        void storage.write(namespace + key, { data: persisted, updatedAt: dataUpdatedAt }).catch(() => {});
    });
    // Restore concurrently with live requests, never delaying rendering or fetching.
    const restored = Promise.all(
        PUBLIC_KEYS.map(async (key) => {
            try {
                const snapshot = await storage.read(namespace + JSON.stringify(key));
                if (
                    !active ||
                    !isCatalogSnapshot(snapshot) ||
                    snapshot.updatedAt > Date.now() ||
                    Date.now() - snapshot.updatedAt > MAX_AGE ||
                    !validData(key, snapshot.data) ||
                    client.getQueryData(key) !== undefined
                )
                    return;
                client.setQueryData(key, snapshot.data, { updatedAt: snapshot.updatedAt });
                // Preserve freshness so reloads reuse recent snapshots and only
                // refresh older ones according to the observer's staleTime.
            } catch {
                /* Storage denial/corruption must not interrupt the live catalogs. */
            }
        })
    );
    return {
        restored,
        stop: () => {
            active = false;
            unsubscribe();
        },
    };
}
