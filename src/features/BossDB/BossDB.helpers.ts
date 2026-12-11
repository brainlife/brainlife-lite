import { IBossDBChannel, IBossDBProject } from '@/domains/bossDB/BossDB.model';
import { BossDBOrdering } from './contexts/BossDBNavigationContext.defs';

export function metadataLabel(value: unknown): string {
    if (typeof value === 'string') return value;
    if (value == null) return '';
    return JSON.stringify(value);
}

export function filterAndSortCollections(
    collections: IBossDBProject[],
    search: string,
    ordering: BossDBOrdering
): IBossDBProject[] {
    const query = search.trim().toLowerCase();
    const matches = query
        ? collections.filter((collection) =>
              [
                  collection.name,
                  collection.blurb,
                  collection.id,
                  ...(collection.species ?? []),
                  ...(collection.tags ?? []),
                  ...(collection.dataTypes ?? []),
              ]
                  .map(metadataLabel)
                  .join(' ')
                  .toLowerCase()
                  .includes(query)
          )
        : collections;

    const descending = ordering.startsWith('-');
    const field = (descending ? ordering.slice(1) : ordering) as 'name' | 'id' | 'date' | 'publications';
    const direction = descending ? -1 : 1;

    return [...matches].sort((left, right) => {
        if (field === 'publications') {
            return ((left.publications?.length ?? 0) - (right.publications?.length ?? 0)) * direction;
        }
        if (field === 'date') {
            return (new Date(left.date).getTime() - new Date(right.date).getTime()) * direction;
        }
        return (
            (left[field] ?? '').localeCompare(right[field] ?? '', undefined, {
                numeric: true,
                sensitivity: 'base',
            }) * direction
        );
    });
}

export function paginateItems<T>(items: T[], pageIndex: number, pageSize: number): T[] {
    const start = Math.max(0, pageIndex) * pageSize;
    return items.slice(start, start + pageSize);
}

export const SUBJECT_SESSION_COLUMN_ID = 'Subject / Session';

export type BossDBTableRow = {
    collection: string;
    experiment: string;
    channel: IBossDBChannel | null;
};

export const ROW_ID_SEPARATOR = '\0';

export function bossDBDatatypeTag(type: string | undefined): 'image' | 'annotation' {
    const value = type?.toLowerCase();
    return value === 'annotation' || value === 'segmentation' ? 'annotation' : 'image';
}

export function bossDBRowId(collection: string, experiment: string, channel: string): string {
    return [collection, experiment, channel].join(ROW_ID_SEPARATOR);
}

export function parseBossDBRowId(id: string): { collection: string; experiment: string; channel: string } | null {
    const [collection, experiment, channel] = id.split(ROW_ID_SEPARATOR);
    if (!collection || !experiment || !channel) return null;
    return { collection, experiment, channel };
}
