import { IBossDBChannel, IBossDBCollection, IBossDBResponse } from '@/models/BossDB.model';
import { queryOptions } from '@tanstack/react-query';
import axios from 'axios';

const catalogQuery = () =>
    queryOptions({
        queryKey: ['bossDB', 'collections', 'catalog'],
        queryFn: async ({ signal }): Promise<IBossDBResponse> => {
            const response = await axios.get<IBossDBResponse>('/api/bossdb/mongo-data.json', { signal });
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
            enabled: !!collectionId,
            select: (catalog): IBossDBCollection => {
                const collection = catalog[collectionId!];
                if (!collection) throw new Error(`Collection ${collectionId} not found`);
                return collection;
            },
        }),
    experiments: (collectionName: string) =>
        queryOptions({
            queryKey: [...bossDBQueries.collections(), 'experiments', collectionName],
            queryFn: async ({ signal }): Promise<string[]> => {
                const response = await axios.get<{ experiments: string[] }>(
                    `https://api.bossdb.io/v1/collection/${encodeURIComponent(collectionName)}/experiment/`,
                    { signal }
                );
                return response.data.experiments || [];
            },
            enabled: !!collectionName,
            staleTime: 5 * 60 * 1000,
            refetchOnWindowFocus: false,
        }),
    channels: (collectionName: string, experiment: string) =>
        queryOptions({
            queryKey: [...bossDBQueries.collections(), 'channels', collectionName, experiment],
            queryFn: async ({ signal }): Promise<IBossDBChannel[]> => {
                const base = `https://api.bossdb.io/v1/collection/${encodeURIComponent(collectionName)}/experiment/${encodeURIComponent(experiment)}`;
                const response = await axios.get<{ channels: string[] }>(`${base}/channel/`, { signal });
                return Promise.all(
                    (response.data.channels || []).map((channel) =>
                        axios
                            .get<IBossDBChannel>(`${base}/channel/${encodeURIComponent(channel)}/`, { signal })
                            .then((item) => item.data)
                    )
                );
            },
            enabled: !!collectionName && !!experiment,
            staleTime: 5 * 60 * 1000,
            refetchOnWindowFocus: false,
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
