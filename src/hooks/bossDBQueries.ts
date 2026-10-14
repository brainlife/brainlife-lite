import { IBossDBCollection, IBossDBResponse } from '@/models/BossDB.model';
import { queryOptions } from '@tanstack/react-query';
import axios from 'axios';

const catalogQuery = () =>
    queryOptions({
        queryKey: ['bossDB', 'collections', 'catalog'],
        // Shared catalog downloads finish into the cache even when a page unmounts.
        queryFn: async (): Promise<IBossDBResponse> => {
            const response = await axios.get<IBossDBResponse>('/api/bossdb/mongo-data.json', { timeout: 30_000 });
            return response.data;
        },
        staleTime: 5 * 60 * 1000,
        gcTime: 30 * 60 * 1000,
        refetchOnWindowFocus: false,
    });

export const bossDBQueries = {
    all: () => ['bossDB'],
    collections: () => [...bossDBQueries.all(), 'collections'],
    list: () =>
        queryOptions({
            ...catalogQuery(),
            select: (catalog) => Object.values(catalog),
        }),
    detail: (collectionId?: string) =>
        queryOptions({
            ...catalogQuery(),
            select: (catalog): IBossDBCollection | IBossDBCollection[] => {
                if (!collectionId) return Object.values(catalog);
                const collection = catalog[collectionId];
                if (!collection) throw new Error(`Collection ${collectionId} not found`);
                return collection;
            },
        }),
    metadata: (collection: string, key?: string) =>
        queryOptions({
            queryKey: [...bossDBQueries.collections(), 'metadata', collection, key],
            queryFn: async () => {
                const url = key
                    ? `https://api.bossdb.io/v1/meta/${collection}/?key=${key}`
                    : `https://api.bossdb.io/v1/collection/${collection}`;

                const response = await axios.get(url);
                return response.data;
            },
            enabled: !!collection,
        }),
    allCollectionsFromAPI: () =>
        queryOptions({
            queryKey: [...bossDBQueries.collections(), 'api-list'],
            queryFn: async () => {
                const response = await axios.get('https://api.bossdb.io/v1/collection/');
                return response.data;
            },
            refetchOnWindowFocus: false,
            refetchOnMount: false,
        }),
};
