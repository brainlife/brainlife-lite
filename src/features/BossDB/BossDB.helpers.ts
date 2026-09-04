import { IBossDBCollection } from '@/models/BossDB.model';

function firstPathSegment(value: string | undefined) {
    return value?.replace(/^\/+/, '').split('/').filter(Boolean)[0];
}

function rootFromCollectionUri(value: string) {
    return value.match(/^bossdb:\/\/([^/]+)/i)?.[1];
}

export function resolveBossDBCollectionName(collection: IBossDBCollection): string {
    const locationRoot = collection.locations.map((location) => firstPathSegment(location.uri)).find(Boolean);
    const collectionRoot = collection.collections.map(rootFromCollectionUri).find(Boolean);
    return locationRoot || collectionRoot || String(collection.id);
}
