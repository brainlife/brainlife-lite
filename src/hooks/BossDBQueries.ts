import { IBossDBResponse, IBossDBCollection } from '@/models/BossDB.model';
import { queryOptions } from '@tanstack/react-query';

export const bossDBQueries = {
    all: () => ['bossDB'],
    collections: () => [...bossDBQueries.all(), 'collections'],
    list: (params?: object) =>
        queryOptions({
            queryKey: [...bossDBQueries.collections(), 'list', params],
            queryFn: async (): Promise<IBossDBCollection[]> => {
                // Use proxy in development, direct URL in production
                const url = import.meta.env.DEV
                    ? '/api/bossdb/metadata'
                    : 'https://bossdb-metadata-snapshot.s3.amazonaws.com/mongo-data.json';

                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data: IBossDBResponse = await response.json();

                // Convert the object to an array of collections
                return Object.values(data);
            },
            refetchOnWindowFocus: false,
            refetchOnMount: false,
        }),
    detail: (collectionId?: string) =>
        queryOptions({
            queryKey: [...bossDBQueries.collections(), 'detail', collectionId],
            queryFn: async (): Promise<IBossDBCollection | IBossDBCollection[]> => {
                if (!collectionId) {
                    // If no collection ID provided, return all collections
                    const url = import.meta.env.DEV
                        ? '/api/bossdb/metadata'
                        : 'https://bossdb-metadata-snapshot.s3.amazonaws.com/mongo-data.json';
                    const response = await fetch(url);

                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }

                    const data: IBossDBResponse = await response.json();
                    return Object.values(data);
                }

                // Get specific collection
                const url = import.meta.env.DEV
                    ? '/api/bossdb/metadata'
                    : 'https://bossdb-metadata-snapshot.s3.amazonaws.com/mongo-data.json';
                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data: IBossDBResponse = await response.json();
                const collection = data[collectionId];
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

                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                return await response.json();
            },
            enabled: !!collection,
        }),
    allCollectionsFromAPI: () =>
        queryOptions({
            queryKey: [...bossDBQueries.collections(), 'api-list'],
            queryFn: async () => {
                const response = await fetch('https://api.bossdb.io/v1/collection/');

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                return await response.json();
            },
            refetchOnWindowFocus: false,
            refetchOnMount: false,
        }),
};
