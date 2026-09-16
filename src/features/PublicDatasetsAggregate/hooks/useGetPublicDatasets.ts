import { bossDBQueries } from '@/hooks/bossDBQueries';
import { dandiQueries } from '@/hooks/dandiQueries';
import { emberQueries } from '@/hooks/emberQueries';
import useGetDataladCollections from '@/hooks/useGetDataladCollections';
import { IBossDBCollection } from '@/models/BossDB.model';
import { ICollection } from '@/models/Collection.model';
import { IDandiset } from '@/models/Dandi.model';
import { IEmberDataset } from '@/models/Ember.model';
import { useQuery } from '@tanstack/react-query';
import prettyBytes from 'pretty-bytes';
import { useMemo } from 'react';

export const PUBLIC_DATASETS_PER_SOURCE = 20;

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
    subjects: number;
    sessions: number;
};

export const SOURCE_LABELS: Record<PublicDatasetSource, string> = {
    dandi: 'DANDI',
    ember: 'Ember',
    bossdb: 'BossDB',
    collections: 'OpenNeuro',
};

export const PUBLIC_DATASET_DATATYPES = [
    'nwb',
    'neuro/anat/t1w',
    'neuro/anat/t2w',
    'neuro/dwi',
    'neuro/func/bold',
    'neuro/eeg',
    'neuro/ieeg',
    'neuro/meg',
    'neuro/microscopy',
] as const;

function mockDatatypesFor(id: string): string[] {
    let hash = 0;
    for (const character of id) hash += character.charCodeAt(0);
    const count = (hash % 3) + 1;
    return Array.from(
        { length: count },
        (_, index) => PUBLIC_DATASET_DATATYPES[(hash + index) % PUBLIC_DATASET_DATATYPES.length]
    );
}

function mockCountsFor(id: string, subjects?: number, sessions?: number) {
    if (subjects && sessions) return { subjects, sessions };

    let hash = 0;
    for (const character of id) hash += character.charCodeAt(0);
    const generatedSubjects = (hash % 80) + 5;
    const generatedSessions = generatedSubjects * ((hash % 3) + 1);
    return { subjects: generatedSubjects, sessions: generatedSessions };
}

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
        const sortedCollections = groupedCollections.sort((a, b) => (a?.version || '').localeCompare(b?.version || ''));
        return sortedCollections[sortedCollections.length - 1];
    });
}

function formatAssetMeta(assetCount?: number, size?: number) {
    const sizeLabel = size ? ` (${prettyBytes(size)})` : '';
    return `${assetCount || 0} assets${sizeLabel}`;
}

function mapDandi(dandiset: IDandiset): PublicDataset {
    const displayVersion = dandiset.most_recent_published_version || dandiset.draft_version;
    const name = displayVersion?.name || `Dataset ${dandiset.identifier}`;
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
        datatypes: ['nwb'],
        ...mockCountsFor(dandiset.identifier),
    };
}

function mapEmber(dataset: IEmberDataset): PublicDataset {
    const displayVersion = dataset.most_recent_published_version || dataset.draft_version;
    const name = displayVersion?.name || `EMBER Dataset ${dataset.identifier}`;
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
        datatypes: mockDatatypesFor(dataset.identifier),
        ...mockCountsFor(dataset.identifier),
    };
}

function mapBossdb(collection: IBossDBCollection): PublicDataset {
    return {
        key: `bossdb:${collection.id}`,
        source: 'bossdb',
        sourceLabel: SOURCE_LABELS.bossdb,
        id: collection.id,
        name: collection.name,
        href: `/public-datasets/bossdb/${collection.id}`,
        caption: `BossDB Collection ${collection.id}`,
        description: collection.blurb || '',
        created: collection.date,
        metaPrimary:
            collection.dataTypes?.length > 0
                ? `${collection.dataTypes.length} data type${collection.dataTypes.length > 1 ? 's' : ''}`
                : undefined,
        datatypes: mockDatatypesFor(collection.id),
        ...mockCountsFor(collection.id),
    };
}

function mapCollection(collection: ICollection): PublicDataset {
    const name = collection.dataset_description?.Name || collection.path || `Collection ${collection._id}`;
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
        datatypes: mockDatatypesFor(collection._id),
        ...mockCountsFor(collection._id, collection.stats?.subjects, collection.stats?.sessions),
    };
}

function useGetPublicDatasets() {
    const dandiQuery = useQuery(dandiQueries.list({ page: 1, pageSize: PUBLIC_DATASETS_PER_SOURCE, draft: true }));
    const emberQuery = useQuery(emberQueries.list({ page: 1, pageSize: PUBLIC_DATASETS_PER_SOURCE, draft: true }));
    const bossdbQuery = useQuery(bossDBQueries.list());
    const collectionsQuery = useGetDataladCollections();

    const data = useMemo(() => {
        const dandi = (dandiQuery.data?.results ?? []).slice(0, PUBLIC_DATASETS_PER_SOURCE).map(mapDandi);
        const ember = (emberQuery.data?.results ?? []).slice(0, PUBLIC_DATASETS_PER_SOURCE).map(mapEmber);
        const bossdb = (bossdbQuery.data ?? []).slice(0, PUBLIC_DATASETS_PER_SOURCE).map(mapBossdb);
        const collections = uniqueifyCollections(collectionsQuery.data ?? [])
            .slice(0, PUBLIC_DATASETS_PER_SOURCE)
            .map(mapCollection);

        return [...dandi, ...ember, ...bossdb, ...collections].sort((a, b) =>
            a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
        );
    }, [dandiQuery.data, emberQuery.data, bossdbQuery.data, collectionsQuery.data]);

    const queries = [dandiQuery, emberQuery, bossdbQuery, collectionsQuery];
    const isLoading = queries.some((query) => query.isLoading);
    const isFetching = queries.some((query) => query.isFetching);
    const isError = queries.every((query) => query.isError);
    const hasPartialError = !isError && queries.some((query) => query.isError);

    return { data, isLoading, isFetching, isError, hasPartialError };
}

export default useGetPublicDatasets;
