import { openNeuroSizesQuery, openNeuroSnapshotKey } from '@/domains/openNeuro/openNeuroQueries';
import { bossDBQueries } from '@/domains/bossDB/bossDBQueries';
import useGetDataladCollections from '@/domains/collection/useGetDataladCollections';
import { IBossDBProject } from '@/domains/bossDB/BossDB.model';
import { ICollection } from '@/domains/collection/Collection.model';
import { IDandiset } from '@/domains/dandi/Dandi.model';
import { useQuery } from '@tanstack/react-query';
import prettyBytes from 'pretty-bytes';
import { useContext, useMemo } from 'react';
import { PublicCatalogCacheReadyContext } from '@/app/publicDatasetCache';

import {
    publicDatasetCatalogQueries,
    PUBLIC_CATALOG_STALE_TIME,
} from '@/domains/openNeuro/publicDatasetCatalogQueries';

export type PublicDatasetSource = 'dandi' | 'ember' | 'bossdb' | 'openneuro' | 'collections';

export type PublicDataset = {
    key: string;
    source: PublicDatasetSource;
    sourceLabel: string;
    id: string;
    name: string;
    href: string;
    caption: string;
    description: string;
    created?: string;
    size?: number;
    metaPrimary?: string;
    datatypes: string[];
    /** DANDI and EMBER version keywords. BossDB uses `tags`. Collections have no equivalent. */
    keywords?: string[];
    tags?: string[];
    version?: string;
    subjects?: number;
    sessions?: number;
};

export const SOURCE_LABELS: Record<PublicDatasetSource, string> = {
    dandi: 'DANDI',
    ember: 'EMBER',
    bossdb: 'BossDB',
    openneuro: 'OpenNeuro',
    collections: 'Dataset Library',
};

function uniqueifyCollections(collections: ICollection[]): ICollection[] {
    const collectionGroups = new Map<string, ICollection[]>();

    collections.forEach((collection) => {
        let key = collection.path;
        if (collection.path.startsWith('OpenNeuro/')) {
            const pathTokens = collection.path.split('/');
            pathTokens.splice(2, pathTokens.length - 2);
            key = pathTokens.join('/');
        }
        if (!key) return;

        const collectionsInMap = collectionGroups.get(key);
        if (!collectionsInMap) {
            collectionGroups.set(key, [collection]);
        } else {
            collectionGroups.set(key, [...collectionsInMap, collection]);
        }
    });

    return Array.from(collectionGroups).map(([, groupedCollections]) => {
        const sortedCollections = groupedCollections.sort((a, b) =>
            (a?.version || '').localeCompare(b?.version || '', undefined, { numeric: true })
        );
        return sortedCollections[sortedCollections.length - 1];
    });
}

function formatAssetMeta(assetCount?: number, size?: number) {
    return (
        [
            assetCount == null ? undefined : `${assetCount.toLocaleString()} ${assetCount === 1 ? 'asset' : 'assets'}`,
            size == null ? undefined : prettyBytes(size),
        ]
            .filter(Boolean)
            .join(' · ') || undefined
    );
}

function mapDandi(dandiset: IDandiset, nwbIds: Set<string>): PublicDataset {
    const displayVersion = dandiset.most_recent_published_version || dandiset.draft_version;
    const name = displayVersion?.name?.trim() || `Dataset ${dandiset.identifier}`;
    const size = displayVersion?.size;

    return {
        key: `dandi:${dandiset.identifier}`,
        source: 'dandi',
        sourceLabel: SOURCE_LABELS.dandi,
        id: dandiset.identifier,
        name,
        href: `/public-datasets/dandi/${dandiset.identifier}`,
        caption: `DANDI Dataset ${dandiset.identifier}`,
        description: dandiset.contact_person ? `Contact: ${dandiset.contact_person}` : '',
        created: dandiset.created,
        size,
        metaPrimary: formatAssetMeta(displayVersion?.asset_count, size),
        datatypes: nwbIds.has(dandiset.identifier) ? ['neuro/nwb'] : [],
        keywords: displayVersion?.keywords,
        version: displayVersion?.version,
    };
}

function mapEmber(dataset: IDandiset, nwbIds: Set<string>): PublicDataset {
    const displayVersion = dataset.most_recent_published_version || dataset.draft_version;
    const name = displayVersion?.name?.trim() || `EMBER Dataset ${dataset.identifier}`;
    const size = displayVersion?.size;

    return {
        key: `ember:${dataset.identifier}`,
        source: 'ember',
        sourceLabel: SOURCE_LABELS.ember,
        id: dataset.identifier,
        name,
        href: `/public-datasets/ember/${dataset.identifier}`,
        caption: `EMBER Dataset ${dataset.identifier}`,
        description: dataset.contact_person ? `Contact: ${dataset.contact_person}` : '',
        created: dataset.created,
        size,
        metaPrimary: formatAssetMeta(displayVersion?.asset_count, size),
        datatypes: nwbIds.has(dataset.identifier) ? ['neuro/nwb'] : [],
        keywords: displayVersion?.keywords,
        version: displayVersion?.version,
    };
}

function mapBossdb(collection: IBossDBProject, counts?: Record<string, number>): PublicDataset {
    const collections = [...new Set(collection.collections ?? [])].map((id) => id.replace(/^bossdb:\/\//, ''));
    const channelCount =
        counts && collections.length > 0 && collections.every((id) => counts[id] !== undefined)
            ? collections.reduce((total, id) => total + counts[id], 0)
            : undefined;
    return {
        key: `bossdb:${collection.id}`,
        source: 'bossdb',
        sourceLabel: SOURCE_LABELS.bossdb,
        id: collection.id,
        name: collection.name?.trim() || `BossDB Collection ${collection.id}`,
        href: `/public-datasets/bossdb/${collection.id}`,
        caption: `BossDB Collection ${collection.id}`,
        description: collection.blurb || '',
        created: collection.date,
        metaPrimary:
            channelCount !== undefined
                ? `${channelCount.toLocaleString()} channel${channelCount === 1 ? '' : 's'}`
                : undefined,
        datatypes: collection.dataTypes ?? [],
        tags: [...new Set((collection.tags ?? []).map((tag) => tag.trim()).filter(Boolean))],
    };
}

function mapCollection(
    collection: ICollection,
    datatypeNames: Map<string, string>,
    sizes?: Record<string, number>
): PublicDataset {
    const snapshotKey = openNeuroSnapshotKey(collection);
    const size = snapshotKey ? sizes?.[snapshotKey] : undefined;
    const name = collection.dataset_description?.Name?.trim() || collection.path || `Collection ${collection._id}`;
    const authors = collection.dataset_description?.Authors?.join(', ');
    const source = collection.path.startsWith('OpenNeuro/') ? 'openneuro' : 'collections';
    const datatypeCount = collection.stats?.datatypes
        ? Object.values(collection.stats.datatypes).reduce((total, count) => total + count, 0)
        : undefined;
    const datatypes = Object.keys(collection.stats?.datatypes ?? {}).flatMap((id) => {
        const name = datatypeNames.get(id);
        // Older collections can store names directly; never display unresolved database IDs.
        if (name) return [name];
        return /^[a-f0-9]{24}$/i.test(id) ? [] : [id];
    });

    return {
        key: `collections:${collection._id}`,
        source,
        sourceLabel: SOURCE_LABELS[source],
        id: collection._id,
        name,
        href: `/public-datasets/library/${collection._id}`,
        caption: `Collection ${collection.path || collection._id}`,
        description: authors ? `Authors: ${authors}` : '',
        created: collection.create_date,
        datatypes,
        size,
        metaPrimary:
            [
                source === 'openneuro' && datatypeCount !== undefined
                    ? `${datatypeCount.toLocaleString()} data-object${datatypeCount === 1 ? '' : 's'}`
                    : undefined,
                size == null ? undefined : prettyBytes(size),
            ]
                .filter(Boolean)
                .join(' · ') || undefined,
        subjects: collection.stats?.subjects,
        sessions: collection.stats?.sessions,
    };
}

function useGetPublicDatasets({ requireDatatypes = false } = {}) {
    const cacheReady = useContext(PublicCatalogCacheReadyContext);
    const dandiQuery = useQuery({ ...publicDatasetCatalogQueries.dandi(), enabled: cacheReady });
    const emberQuery = useQuery({ ...publicDatasetCatalogQueries.ember(), enabled: cacheReady });
    const dandiNwbQuery = useQuery({ ...publicDatasetCatalogQueries.nwb('dandi'), enabled: cacheReady });
    const emberNwbQuery = useQuery({ ...publicDatasetCatalogQueries.nwb('ember'), enabled: cacheReady });
    const bossdbQuery = useQuery({ ...bossDBQueries.list(), enabled: cacheReady });
    const channelCountsQuery = useQuery({ ...bossDBQueries.channelCounts(), enabled: cacheReady });
    const collectionsQuery = useGetDataladCollections({
        staleTime: PUBLIC_CATALOG_STALE_TIME,
        refetchOnWindowFocus: false,
        enabled: cacheReady,
    });
    const datatypesQuery = useQuery({ ...publicDatasetCatalogQueries.datatypeNames(), enabled: cacheReady });

    const openNeuroSizes = useQuery({
        ...openNeuroSizesQuery(uniqueifyCollections(collectionsQuery.data ?? [])),
        enabled:
            cacheReady &&
            collectionsQuery.isSuccess &&
            (collectionsQuery.data ?? []).some((collection) => !!openNeuroSnapshotKey(collection)),
    });

    const data = useMemo(() => {
        const datatypeNames = new Map<string, string>();
        for (const datatype of datatypesQuery.data ?? []) {
            if (datatype._id && datatype.name) datatypeNames.set(datatype._id, datatype.name);
        }
        const dandiNwbIds = new Set(dandiNwbQuery.data ?? []);
        const emberNwbIds = new Set(emberNwbQuery.data ?? []);
        const dandi = (dandiQuery.data ?? []).map((dataset) => mapDandi(dataset, dandiNwbIds));
        const ember = (emberQuery.data ?? []).map((dataset) => mapEmber(dataset, emberNwbIds));
        const bossdb = (bossdbQuery.data ?? []).map((collection) => mapBossdb(collection, channelCountsQuery.data));
        const collections = uniqueifyCollections(collectionsQuery.data ?? []).map((collection) =>
            mapCollection(collection, datatypeNames, openNeuroSizes.data)
        );

        return [...dandi, ...ember, ...bossdb, ...collections].sort((a, b) =>
            a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
        );
    }, [
        dandiQuery.data,
        emberQuery.data,
        dandiNwbQuery.data,
        emberNwbQuery.data,
        bossdbQuery.data,
        channelCountsQuery.data,
        collectionsQuery.data,
        openNeuroSizes.data,
        datatypesQuery.data,
    ]);

    const sources: PublicDatasetSource[] = ['dandi', 'ember', 'bossdb', 'openneuro', 'collections'];
    const queries = [dandiQuery, emberQuery, bossdbQuery, collectionsQuery, collectionsQuery];
    const datatypeQueriesBySource = [dandiNwbQuery, emberNwbQuery, undefined, datatypesQuery, datatypesQuery];
    const failedDatatypeSources = sources.filter((_, index) => datatypeQueriesBySource[index]?.isError);
    const loadingDatatypeSources = sources.filter((_, index) => datatypeQueriesBySource[index]?.isPending);
    const failedSources = sources.filter(
        (source, index) => queries[index].isError || (requireDatatypes && failedDatatypeSources.includes(source))
    );
    const loadingSources = sources.filter(
        (source, index) => queries[index].isPending || (requireDatatypes && loadingDatatypeSources.includes(source))
    );
    const allQueries = [
        ...new Set([...queries, dandiNwbQuery, emberNwbQuery, datatypesQuery, channelCountsQuery, openNeuroSizes]),
    ];
    const retryFailedSources = () =>
        Promise.all(allQueries.filter((query) => query.isError).map((query) => query.refetch()));
    const isLoading = loadingSources.length > 0;
    const isFetching = allQueries.some((query) => query.isFetching);
    const isError = failedSources.length === sources.length;
    const hasPartialError = !isError && failedSources.length > 0;

    return {
        data,
        isLoading,
        isFetching,
        isError,
        hasPartialError,
        failedSources,
        loadingSources,
        failedDatatypeSources,
        loadingDatatypeSources,
        retryFailedSources,
    };
}

export default useGetPublicDatasets;
