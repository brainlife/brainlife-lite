import {
    IBossDBMetadataChannelAttributes,
    IBossDBMetadataCollectionAttributes,
    IBossDBMetadataExperimentAttributes,
    IBossDBMetadataList,
    IBossDBMetadataProjectAttributes,
    IBossDBMetadataResource,
    IBossDBProject,
    IBossDBResponse,
} from './BossDB.model';
import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import plainHttp from '@/lib/plainHttp';

const METADATA_API = 'https://api.metadata.bossdb.org/api/latest';
const CHANNEL_FETCH_CONCURRENCY = 8;

export type BossDBExperimentChannels = {
    experiment: IBossDBMetadataResource<IBossDBMetadataExperimentAttributes>;
    channels: IBossDBMetadataResource<IBossDBMetadataChannelAttributes>[];
};

async function mapWithConcurrency<T, R>(
    items: T[],
    concurrency: number,
    mapper: (item: T) => Promise<R>
): Promise<R[]> {
    const results = new Array<R>(items.length);
    let nextIndex = 0;

    async function worker() {
        while (nextIndex < items.length) {
            const index = nextIndex;
            nextIndex += 1;
            results[index] = await mapper(items[index]);
        }
    }

    await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => worker()));
    return results;
}

async function queryMetadata<TAttributes>(
    resource: string,
    filter: Record<string, string>,
    signal?: AbortSignal
): Promise<IBossDBMetadataList<TAttributes>> {
    const response = await plainHttp.post<IBossDBMetadataList<TAttributes>>(
        `${METADATA_API}/${resource}/query`,
        filter,
        {
            signal,
        }
    );
    return response.data;
}

const catalogQuery = () =>
    queryOptions({
        queryKey: ['bossDB', 'collections', 'catalog'],
        // Shared catalog downloads finish into the cache even when a page unmounts.
        queryFn: async (): Promise<IBossDBResponse> => {
            const response = await plainHttp.get<IBossDBResponse>('/api/bossdb/mongo-data.json', { timeout: 30_000 });
            return response.data;
        },
        staleTime: 5 * 60 * 1000,
        gcTime: 30 * 60 * 1000,
        refetchOnWindowFocus: false,
    });

export const bossDBQueries = {
    all: () => ['bossDB'],
    collections: () => [...bossDBQueries.all(), 'collections'],
    channelCounts: () =>
        queryOptions({
            queryKey: ['bossDB', 'channel-counts'],
            queryFn: async (): Promise<Record<string, number>> => {
                const response = await plainHttp.post<IBossDBMetadataList<IBossDBMetadataChannelAttributes>>(
                    `${METADATA_API}/channels/query`,
                    {},
                    { timeout: 30_000 }
                );
                const page = response.data;
                if (!Array.isArray(page.data) || page.count !== page.data.length) {
                    throw new Error('BossDB channel index is incomplete');
                }
                const channels = new Map<string, Set<string>>();
                for (const channel of page.data) {
                    const experiment = channel.attributes.Experiment;
                    const collection = experiment?.match(/^bossdb:\/\/([^/]+)\//)?.[1];
                    if (!collection) continue;
                    const ids = channels.get(collection) ?? new Set<string>();
                    ids.add(channel.attributes.ID || channel.id);
                    channels.set(collection, ids);
                }
                return Object.fromEntries([...channels].map(([collection, ids]) => [collection, ids.size]));
            },
            staleTime: 24 * 60 * 60 * 1000,
            gcTime: 24 * 60 * 60 * 1000,
            refetchOnWindowFocus: false,
            retry: 1,
        }),
    list: () =>
        queryOptions({
            ...catalogQuery(),
            select: (catalog) => Object.values(catalog),
        }),
    detail: (collectionId?: string) =>
        queryOptions({
            ...catalogQuery(),
            enabled: !!collectionId,
            select: (catalog): IBossDBProject => {
                const collection = catalog[collectionId!];
                if (!collection) throw new Error(`Collection ${collectionId} not found`);
                return collection;
            },
        }),
    projectMetadata: (projectId?: string) =>
        queryOptions({
            queryKey: [...bossDBQueries.all(), 'project-metadata', projectId],
            enabled: Boolean(projectId),
            queryFn: async ({ signal }) => {
                const page = await queryMetadata<IBossDBMetadataProjectAttributes>(
                    'projects',
                    { ID: projectId! },
                    signal
                );
                return page.data[0] ?? null;
            },
            staleTime: 5 * 60 * 1000,
            refetchOnWindowFocus: false,
        }),
    collectionDetails: (collectionIds: string[]) =>
        queryOptions({
            queryKey: [...bossDBQueries.collections(), 'details', collectionIds],
            enabled: collectionIds.length > 0,
            queryFn: ({ signal }) =>
                mapWithConcurrency(collectionIds, CHANNEL_FETCH_CONCURRENCY, async (collectionId) => {
                    const page = await queryMetadata<IBossDBMetadataCollectionAttributes>(
                        'collections',
                        { ID: collectionId },
                        signal
                    );
                    return page.data[0] ?? null;
                }),
            staleTime: 5 * 60 * 1000,
            refetchOnWindowFocus: false,
        }),
    experiments: (collectionId: string) =>
        queryOptions({
            queryKey: [...bossDBQueries.collections(), 'experiments', collectionId],
            enabled: Boolean(collectionId),
            queryFn: async ({ signal }) => {
                const page = await queryMetadata<IBossDBMetadataExperimentAttributes>(
                    'experiments',
                    { Collection: collectionId },
                    signal
                );
                return page.data;
            },
            staleTime: 5 * 60 * 1000,
            refetchOnWindowFocus: false,
        }),
    experimentChannels: (experiments: IBossDBMetadataResource<IBossDBMetadataExperimentAttributes>[]) =>
        queryOptions({
            queryKey: [
                ...bossDBQueries.collections(),
                'experiment-channels',
                experiments.map((experiment) => experiment.attributes.ID ?? ''),
            ],
            enabled: experiments.length > 0,
            placeholderData: keepPreviousData,
            staleTime: 5 * 60 * 1000,
            refetchOnWindowFocus: false,
            queryFn: async ({ signal }): Promise<BossDBExperimentChannels[]> =>
                mapWithConcurrency(experiments, CHANNEL_FETCH_CONCURRENCY, async (experiment) => {
                    const experimentId = experiment.attributes.ID ?? '';
                    if (!experimentId) return { experiment, channels: [] };
                    const page = await queryMetadata<IBossDBMetadataChannelAttributes>(
                        'channels',
                        { Experiment: experimentId },
                        signal
                    );
                    return { experiment, channels: page.data };
                }),
        }),
};
