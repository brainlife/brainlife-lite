import { ICollection } from '@/domains/collection/Collection.model';
import { CollectionOrdering } from './contexts/CollectionNavigationContext.defs';

// We need to remove the version number from the path and group by a common prefix key
export function collectionGroupKey(path: string | undefined): string {
    if (!path) return '';
    if (path.startsWith('OpenNeuro/')) {
        const pathTokens = path.split('/');
        pathTokens.splice(2, pathTokens.length - 2);
        return pathTokens.join('/');
    }
    return path;
}

export function latestCollectionsGroupedByKey(collections: ICollection[]): ICollection[] {
    const latestByPath = new Map<string, ICollection>();
    for (const collection of collections) {
        const key = collectionGroupKey(collection.path);
        if (!key) continue;
        const existing = latestByPath.get(key);
        if (!existing || (collection.version || '').localeCompare(existing.version || '') > 0) {
            latestByPath.set(key, collection);
        }
    }
    return [...latestByPath.values()];
}

function createdTime(value: string | undefined): number {
    if (!value) return 0;
    const time = new Date(value).getTime();
    return Number.isNaN(time) ? 0 : time;
}

function compareText(left: string, right: string): number {
    return left.localeCompare(right, undefined, { numeric: true, sensitivity: 'base' });
}

export function filterAndSortCollections(
    collections: ICollection[],
    search: string,
    ordering: CollectionOrdering,
    options?: {
        datatypeId?: string;
        datatypeName?: (datatypeId: string) => string | undefined;
    }
): ICollection[] {
    const datatypeName = options?.datatypeName;
    const unique = latestCollectionsGroupedByKey(collections);
    const datatypeId = options?.datatypeId;
    const scoped = datatypeId
        ? unique.filter((collection) => Boolean(collection.stats?.datatypes?.[datatypeId]))
        : unique;
    const query = search.trim().toLowerCase();
    const matches = query
        ? scoped.filter(
              (collection) =>
                  (collection.dataset_description?.Name || '').toLowerCase().includes(query) ||
                  (collection.path || '').toLowerCase().includes(query) ||
                  (collection.dataset_description?.Authors || []).some((author) =>
                      author.toLowerCase().includes(query)
                  ) ||
                  Object.keys(collection.stats?.datatypes || {}).some(
                      (datatypeId) =>
                          datatypeId.toLowerCase().includes(query) ||
                          (datatypeName?.(datatypeId) || '').toLowerCase().includes(query)
                  )
          )
        : scoped;

    const descending = ordering.startsWith('-');
    const field = (descending ? ordering.slice(1) : ordering) as 'created' | 'name' | 'path' | 'subjects';
    const direction = descending ? -1 : 1;

    return [...matches].sort((left, right) => {
        if (field === 'created') {
            return (createdTime(left.create_date) - createdTime(right.create_date)) * direction;
        }
        if (field === 'subjects') {
            return ((left.stats?.subjects ?? 0) - (right.stats?.subjects ?? 0)) * direction;
        }
        if (field === 'name') {
            return compareText(left.dataset_description?.Name || '', right.dataset_description?.Name || '') * direction;
        }
        return compareText(left.path || '', right.path || '') * direction;
    });
}

export function paginateItems<T>(items: T[], pageIndex: number, pageSize: number): T[] {
    const start = Math.max(0, pageIndex) * pageSize;
    return items.slice(start, start + pageSize);
}
