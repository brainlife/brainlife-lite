import { bossDBQueries } from '@/hooks/bossDBQueries';
import useGetDataladCollections from '@/hooks/useGetDataladCollections';
import { IBossDBCollection } from '@/models/BossDB.model';
import { ICollection } from '@/models/Collection.model';
import { IDandiset } from '@/models/Dandi.model';
import { IEmberDataset } from '@/models/Ember.model';
import { useQuery } from '@tanstack/react-query';
import prettyBytes from 'pretty-bytes';
import { useContext, useMemo } from 'react';
import { PublicCatalogCacheReadyContext } from '../publicDatasetCache';

import { publicDatasetCatalogQueries, PUBLIC_CATALOG_STALE_TIME } from '../publicDatasetCatalog.queries';

export type PublicDatasetSource = 'dandi' | 'ember' | 'bossdb' | 'collections';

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
    subjects?: number;
    sessions?: number;
};

export const SOURCE_LABELS: Record<PublicDatasetSource, string> = {
    dandi: 'DANDI',
    ember: 'EMBER',
    bossdb: 'BossDB',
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
    };
}

function mapEmber(dataset: IEmberDataset, nwbIds: Set<string>): PublicDataset {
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
    };
}

function mapBossdb(collection: IBossDBCollection): PublicDataset {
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
            collection.dataTypes?.length > 0
                ? `${collection.dataTypes.length} data type${collection.dataTypes.length > 1 ? 's' : ''}`
                : undefined,
        datatypes: collection.dataTypes ?? [],
    };
}

function mapCollection(collection: ICollection, datatypeNames: Map<string, string>): PublicDataset {
    const name = collection.dataset_description?.Name?.trim() || collection.path || `Collection ${collection._id}`;
    const authors = collection.dataset_description?.Authors?.join(', ');

    return {
        key: `collections:${collection._id}`,
        source: 'collections',
        sourceLabel: SOURCE_LABELS.collections,
        id: collection._id,
        name,
        href: `/public-datasets/library/${collection._id}`,
        caption: `Collection ${collection.path || collection._id}`,
        description: authors ? `Authors: ${authors}` : '',
        created: collection.create_date,
        datatypes: Object.keys(collection.stats?.datatypes ?? {}).flatMap((id) => {
            const name = datatypeNames.get(id);
            // Older collections can store names directly; never display unresolved database IDs.
            return name ? [name] : /^[a-f0-9]{24}$/i.test(id) ? [] : [id];
        }),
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
    const collectionsQuery = useGetDataladCollections({
        staleTime: PUBLIC_CATALOG_STALE_TIME,
        refetchOnWindowFocus: false,
        enabled: cacheReady,
    });
    const datatypesQuery = useQuery({ ...publicDatasetCatalogQueries.datatypeNames(), enabled: cacheReady });

    const data = useMemo(() => {
        const datatypeNames = new Map<string, string>();
        for (const datatype of datatypesQuery.data ?? []) {
            if (datatype._id && datatype.name) datatypeNames.set(datatype._id, datatype.name);
        }
        const dandiNwbIds = new Set(dandiNwbQuery.data ?? []);
        const emberNwbIds = new Set(emberNwbQuery.data ?? []);
        const dandi = (dandiQuery.data ?? []).map((dataset) => mapDandi(dataset, dandiNwbIds));
        const ember = (emberQuery.data ?? []).map((dataset) => mapEmber(dataset, emberNwbIds));
        const bossdb = (bossdbQuery.data ?? []).map(mapBossdb);
        const collections = uniqueifyCollections(collectionsQuery.data ?? []).map((collection) =>
            mapCollection(collection, datatypeNames)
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
        collectionsQuery.data,
        datatypesQuery.data,
    ]);

    const sources: PublicDatasetSource[] = ['dandi', 'ember', 'bossdb', 'collections'];
    const queries = [dandiQuery, emberQuery, bossdbQuery, collectionsQuery];
    const datatypeQueriesBySource = [dandiNwbQuery, emberNwbQuery, undefined, datatypesQuery];
    const failedDatatypeSources = sources.filter((_, index) => datatypeQueriesBySource[index]?.isError);
    const loadingDatatypeSources = sources.filter((_, index) => datatypeQueriesBySource[index]?.isPending);
    const failedSources = sources.filter(
        (source, index) => queries[index].isError || (requireDatatypes && failedDatatypeSources.includes(source))
    );
    const loadingSources = sources.filter(
        (source, index) => queries[index].isPending || (requireDatatypes && loadingDatatypeSources.includes(source))
    );
    const allQueries = [...queries, dandiNwbQuery, emberNwbQuery, datatypesQuery];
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
