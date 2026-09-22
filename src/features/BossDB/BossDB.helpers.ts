import { IBossDBChannel, IBossDBCollection } from '@/models/BossDB.model';
import { BossDBOrdering } from './contexts/BossDBNavigationContext.defs';

function firstPathSegment(value: string | undefined) {
    return value?.replace(/^\/+/, '').split('/').filter(Boolean)[0];
}

function rootFromCollectionUri(value: string) {
    return value.match(/^bossdb:\/\/([^/]+)/i)?.[1];
}

export function resolveBossDBCollectionName(collection: IBossDBCollection): string {
    const locationRoot = (collection.locations ?? []).map((location) => firstPathSegment(location.uri)).find(Boolean);
    const collectionRoot = (collection.collections ?? []).map(rootFromCollectionUri).find(Boolean);
    return locationRoot || collectionRoot || String(collection.id);
}

export function metadataLabel(value: unknown): string {
    if (typeof value === 'string') return value;
    if (value == null) return '';
    return JSON.stringify(value);
}

export function collectionSearchText(collection: IBossDBCollection): string {
    return [
        collection.name,
        collection.blurb,
        collection.id,
        ...(collection.species ?? []),
        ...(collection.tags ?? []),
        ...(collection.dataTypes ?? []),
    ]
        .map(metadataLabel)
        .join(' ')
        .toLowerCase();
}

export function compareCollections(a: IBossDBCollection, b: IBossDBCollection, ordering: BossDBOrdering): number {
    const descending = ordering.startsWith('-');
    const field = (descending ? ordering.slice(1) : ordering) as 'name' | 'id' | 'date' | 'publications';
    const direction = descending ? -1 : 1;

    if (field === 'publications') {
        return ((a.publications?.length ?? 0) - (b.publications?.length ?? 0)) * direction;
    }
    if (field === 'date') {
        return (new Date(a.date).getTime() - new Date(b.date).getTime()) * direction;
    }

    return (a[field] ?? '').localeCompare(b[field] ?? '', undefined, { numeric: true, sensitivity: 'base' }) * direction;
}

export function filterAndSortCollections(
    collections: IBossDBCollection[],
    search: string,
    ordering: BossDBOrdering
): IBossDBCollection[] {
    const query = search.trim().toLowerCase();
    const matches = query
        ? collections.filter((collection) => collectionSearchText(collection).includes(query))
        : collections;
    return [...matches].sort((left, right) => compareCollections(left, right, ordering));
}

export function paginateItems<T>(items: T[], pageIndex: number, pageSize: number): T[] {
    const start = Math.max(0, pageIndex) * pageSize;
    return items.slice(start, start + pageSize);
}

export function filterChannels(channels: IBossDBChannel[], searchTerm: string): IBossDBChannel[] {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return channels;
    return channels.filter(
        (item) =>
            item.name.toLowerCase().includes(term) ||
            (item.type && item.type.toLowerCase().includes(term)) ||
            (item.datatype && item.datatype.toLowerCase().includes(term))
    );
}
