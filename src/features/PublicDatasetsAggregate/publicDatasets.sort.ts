import { PublicDataset } from './hooks/useGetPublicDatasets';

export const PUBLIC_DATASET_SORT_OPTIONS = [
    { value: 'relevance', label: 'Relevance' },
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

// Prefer identity/title matches; author/contact and descriptive matches remain
// searchable but do not outrank a dataset explicitly named by the query.
function relevance(dataset: PublicDataset, query: string): number {
    const phrase = query.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!phrase) return 0;
    const name = dataset.name.toLowerCase();
    const id = dataset.id.toLowerCase();
    const terms = phrase.split(' ');
    const exact = id === phrase ? 10000 : name === phrase ? 5000 : 0;
    const titlePhrase = name.startsWith(phrase) ? 1000 : name.includes(phrase) ? 500 : 0;
    return (
        exact +
        titlePhrase +
        terms.reduce(
            (score, term) =>
                score +
                (id === term ? 200 : id.includes(term) ? 60 : 0) +
                (name.includes(term) ? 100 : 0) +
                (dataset.datatypes.some((datatype) => datatype.toLowerCase().includes(term)) ? 30 : 0) +
                ((dataset.tags ?? []).some((tag) => tag.toLowerCase().includes(term)) ? 20 : 0) +
                (dataset.description.toLowerCase().includes(term) ? 10 : 0),
            0
        )
    );
}

export function sortPublicDatasets(datasets: PublicDataset[], sortBy: PublicDatasetSort, query = ''): PublicDataset[] {
    const scores =
        sortBy === 'relevance' ? new Map(datasets.map((dataset) => [dataset.key, relevance(dataset, query)])) : null;
    return [...datasets].sort((a, b) => {
        switch (sortBy) {
            case 'relevance':
                return (scores?.get(b.key) ?? 0) - (scores?.get(a.key) ?? 0) || compareNames(a, b);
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
