import { IBossDBCollection, IBossDBResponse } from '@/models/BossDB.model';
import { queryOptions } from '@tanstack/react-query';
import axios from 'axios';

export const bossDBQueries = {
    all: () => ['bossDB'],
    collections: () => [...bossDBQueries.all(), 'collections'],
    list: (params?: object) =>
        queryOptions({
            queryKey: [...bossDBQueries.collections(), 'list', params],
            queryFn: async () => {
                const response = await axios.get<IBossDBResponse>('/api/bossdb/mongo-data.json');
                return Object.values(response.data);
            },
            refetchOnWindowFocus: false,
            refetchOnMount: false,
        }),
    detail: (collectionId?: string) =>
        queryOptions({
            queryKey: [...bossDBQueries.collections(), 'detail', collectionId],
            queryFn: async (): Promise<IBossDBCollection | IBossDBCollection[]> => {
                const response = await axios.get<IBossDBResponse>('/api/bossdb/mongo-data.json');

                if (!collectionId) {
                    return Object.values(response.data);
                }

                const collection = response.data[collectionId];
                if (!collection) {
                    throw new Error(`Collection ${collectionId} not found`);
                }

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
