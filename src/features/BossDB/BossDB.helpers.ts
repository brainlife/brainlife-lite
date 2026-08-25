import { IBossDBCollection } from '@/models/BossDB.model';

const BOSSDB_BUCKET = 'bossdb-open-data';

function firstPathSegment(value: string | undefined) {
    return value?.replace(/^\/+/, '').split('/').filter(Boolean)[0];
}

function rootFromCollectionUri(value: string) {
    const match = value.match(/^bossdb:\/\/([^/]+)/i);
    return match?.[1];
}

function rootsFromNeuroglancer(value: string | undefined) {
    if (!value) return [];
    let decoded = value;
    try {
        decoded = decodeURIComponent(value);
    } catch {
        // The original URL can still contain a directly readable S3 path.
    }
    return Array.from(decoded.matchAll(/bossdb-open-data\/([^/"|}]+)/g), (match) => match[1]);
}

export interface ResolvedBossDBSourceConfig {
    bucket: typeof BOSSDB_BUCKET;
    prefix: string;
    prefixes: string[];
    locations: IBossDBCollection['locations'];
    collection_uris: string[];
    neuroglancer_url?: string;
    resolver: 'bossdb-metadata-v1';
}

export function resolveBossDBSourceConfig(collection: IBossDBCollection): ResolvedBossDBSourceConfig {
    const locationRoots = collection.locations.map((location) => firstPathSegment(location.uri)).filter(Boolean);
    const collectionRoots = collection.collections.map(rootFromCollectionUri).filter(Boolean);
    const neuroglancerRoots = rootsFromNeuroglancer(collection.neuroglancer?.URI);
    const roots = Array.from(
        new Set([...locationRoots, ...collectionRoots, ...neuroglancerRoots, collection.id].filter(Boolean) as string[])
    );
    const prefixes = roots.map((root) => `${root.replace(/\/+$/, '')}/`);

    return {
        bucket: BOSSDB_BUCKET,
        prefix: prefixes[0],
        prefixes,
        locations: collection.locations,
        collection_uris: collection.collections,
        neuroglancer_url: collection.neuroglancer?.URI || undefined,
        resolver: 'bossdb-metadata-v1',
    };
}
