import { PublicDataset } from './hooks/useGetPublicDatasets';

export const PUBLIC_DATASET_SORT_OPTIONS = [
    { value: 'name-asc', label: 'Name (A–Z)' },
    { value: 'name-desc', label: 'Name (Z–A)' },
    { value: 'created-desc', label: 'Date created (newest)' },
    { value: 'created-asc', label: 'Date created (oldest)' },
    { value: 'size-desc', label: 'Size (largest)' },
    { value: 'size-asc', label: 'Size (smallest)' },
    { value: 'source-asc', label: 'Source' },
] as const;

export type PublicDatasetSort = (typeof PUBLIC_DATASET_SORT_OPTIONS)[number]['value'];

export const DEFAULT_PUBLIC_DATASET_SORT: PublicDatasetSort = 'name-asc';

function compareNames(a: PublicDataset, b: PublicDataset) {
    return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
}

function compareNullableNumber(a: number | undefined, b: number | undefined, direction: 'asc' | 'desc') {
    const aMissing = a == null;
    const bMissing = b == null;
    if (aMissing && bMissing) return 0;
    if (aMissing) return 1;
    if (bMissing) return -1;
    return direction === 'asc' ? a - b : b - a;
}

function compareNullableDate(a: string | undefined, b: string | undefined, direction: 'asc' | 'desc') {
    const aTime = a ? Date.parse(a) : Number.NaN;
    const bTime = b ? Date.parse(b) : Number.NaN;
    return compareNullableNumber(
        Number.isNaN(aTime) ? undefined : aTime,
        Number.isNaN(bTime) ? undefined : bTime,
        direction
    );
}

export function sortPublicDatasets(datasets: PublicDataset[], sortBy: PublicDatasetSort): PublicDataset[] {
    return [...datasets].sort((a, b) => {
        switch (sortBy) {
            case 'name-asc':
                return compareNames(a, b);
            case 'name-desc':
                return compareNames(b, a);
            case 'created-desc':
                return compareNullableDate(a.created, b.created, 'desc') || compareNames(a, b);
            case 'created-asc':
                return compareNullableDate(a.created, b.created, 'asc') || compareNames(a, b);
            case 'size-desc':
                return compareNullableNumber(a.size, b.size, 'desc') || compareNames(a, b);
            case 'size-asc':
                return compareNullableNumber(a.size, b.size, 'asc') || compareNames(a, b);
            case 'source-asc':
                return (
                    a.sourceLabel.localeCompare(b.sourceLabel, undefined, { sensitivity: 'base' }) || compareNames(a, b)
                );
            default:
                return compareNames(a, b);
        }
    });
}
