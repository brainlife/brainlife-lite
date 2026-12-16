import { getFileExtension, type S3Item } from './s3.helpers';

export type SortDirection = 'desc' | 'asc' | undefined;

export interface S3ItemFilters {
    nameFilter: string;
    typeFilter: string;
    sortByModified: SortDirection;
    sortBySize: SortDirection;
    sortByName: SortDirection;
}

export interface DownloadProgress {
    type: 'single' | 'multiple';
    progress?: number;
    total?: number;
    percentageComplete?: number;
}

interface S3ListingResponse {
    folders: { Name: string; Prefix: string }[];
    objects: { Name: string; Key: string; Size: number; LastModified: string }[];
}

export const filterAndSortS3Items = (
    s3Items: S3Item[],
    { nameFilter, typeFilter, sortByModified, sortBySize, sortByName }: S3ItemFilters
): S3Item[] => {
    let filtered = [...s3Items];
    if (nameFilter) {
        filtered = filtered.filter((item) => item.name.toLowerCase().includes(nameFilter.toLowerCase()));
    }
    if (typeFilter) {
        filtered = filtered.filter((item) => {
            const extension = getFileExtension(item.name);
            return extension.includes(typeFilter.toLowerCase());
        });
    }

    if (sortByModified) {
        filtered.sort((a, b) => {
            if (!a.modified && !b.modified) return 0;
            if (!a.modified) return 1;
            if (!b.modified) return -1;

            if (sortByModified === 'desc') {
                return new Date(b.modified).getTime() - new Date(a.modified).getTime();
            } else {
                return new Date(a.modified).getTime() - new Date(b.modified).getTime();
            }
        });
    }

    if (sortBySize) {
        filtered.sort((a, b) => {
            if (!a.size && !b.size) return 0;
            if (!a.size) return 1;
            if (!b.size) return -1;

            if (sortBySize === 'desc') {
                return (b.size || 0) - (a.size || 0);
            } else {
                return (a.size || 0) - (b.size || 0);
            }
        });
    }

    if (sortByName) {
        filtered.sort((a, b) => {
            if (!a.name && !b.name) return 0;
            if (!a.name) return 1;
            if (!b.name) return -1;

            if (sortByName === 'desc') {
                return b.name.localeCompare(a.name);
            } else {
                return a.name.localeCompare(b.name);
            }
        });
    }

    return filtered;
};

export const getNextSortDirection = (current: SortDirection): SortDirection =>
    current === 'desc' ? undefined : current === 'asc' ? 'desc' : 'asc';

export const mapS3ListingToItems = (listing: S3ListingResponse): S3Item[] => [
    ...listing.folders.map((folder) => ({
        name: folder.Name,
        path: folder.Prefix,
        type: 'folder' as const,
        size: undefined,
        selected: false,
        modified: undefined,
    })),
    ...listing.objects.map((obj) => ({
        name: obj.Name,
        path: obj.Key,
        type: 'file' as const,
        size: obj.Size,
        selected: false,
        modified: obj.LastModified,
    })),
];

export const buildBreadcrumbTrail = (prefix: string, rootName: string | undefined) =>
    prefix
        .split('/')
        .filter(Boolean)
        .reduce(
            (trail, segment) => [
                ...trail,
                { name: segment as string | undefined, path: `${trail.at(-1)?.path}${segment}/` },
            ],
            [{ name: rootName, path: '' }]
        );

export const toDownloadProgress = (
    type: DownloadProgress['type'],
    loaded: number,
    total: number | undefined
): DownloadProgress => ({
    type,
    progress: loaded,
    total,
    percentageComplete: total ? Math.round(100 * (loaded / total)) : undefined,
});

export const getDownloadSelectedLabel = (selectedItems: S3Item[]): string =>
    selectedItems.length > 1
        ? `${selectedItems.length} as .tar`
        : selectedItems[0].type === 'file'
          ? `${selectedItems[0].name}`
          : `${selectedItems[0].name} folder`;
