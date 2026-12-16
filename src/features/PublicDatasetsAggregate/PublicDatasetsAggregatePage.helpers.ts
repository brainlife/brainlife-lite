import type { PublicDataset } from './hooks/useGetPublicDatasets';

export function getDatatypeOptions(datasets: PublicDataset[], datatypeFilter: string): string[] {
    const datatypes = Array.from(new Set(datasets.flatMap((dataset) => dataset.datatypes))).sort();
    return datatypes.includes(datatypeFilter) || datatypeFilter === 'all' ? datatypes : [datatypeFilter, ...datatypes];
}

export function filterDatasetsBySearch(
    datasets: PublicDataset[],
    searchTerm: string,
    datatypeFilter: string
): PublicDataset[] {
    const terms = searchTerm.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return datasets.filter((dataset) => {
        if (datatypeFilter !== 'all' && !dataset.datatypes.includes(datatypeFilter)) return false;
        const text = [
            dataset.name,
            dataset.caption,
            dataset.description,
            dataset.sourceLabel,
            dataset.id,
            ...dataset.datatypes,
            ...(dataset.keywords ?? []),
            ...(dataset.tags ?? []),
        ]
            .join(' ')
            .toLowerCase();
        return terms.every((term) => text.includes(term));
    });
}

export function getPageWindow(totalItems: number, itemsPerPage: number, requestedPage: number) {
    const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
    const currentPage = Math.min(Math.floor(requestedPage), totalPages);
    const startIndex = (currentPage - 1) * itemsPerPage;
    return { totalPages, currentPage, startIndex };
}
