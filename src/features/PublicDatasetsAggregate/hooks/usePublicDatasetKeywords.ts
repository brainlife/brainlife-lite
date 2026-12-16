import { dandiQueries } from '@/domains/dandi/dandiQueries';
import { emberQueries } from '@/domains/ember/emberQueries';
import { useQueries } from '@tanstack/react-query';
import { PUBLIC_CATALOG_STALE_TIME } from '@/domains/openNeuro/publicDatasetCatalogQueries';
import { PublicDataset } from './useGetPublicDatasets';

function cleanTerms(terms: string[] | undefined) {
    return [...new Set((terms ?? []).map((term) => term.trim()).filter(Boolean))];
}

function usePublicDatasetKeywords(datasets: PublicDataset[]) {
    const results = useQueries({
        queries: datasets.map((dataset) => {
            const version = dataset.version ?? '';
            const details =
                dataset.source === 'ember'
                    ? emberQueries.versionDetails(dataset.id, version)
                    : dandiQueries.versionDetails(dataset.id, version);
            const listedKeywords = cleanTerms(dataset.keywords);
            const canLoad = (dataset.source === 'dandi' || dataset.source === 'ember') && version.length > 0;
            return {
                ...details,
                queryKey: canLoad ? details.queryKey : ['public-dataset-keywords', dataset.key],
                enabled: canLoad && listedKeywords.length === 0,
                staleTime: PUBLIC_CATALOG_STALE_TIME,
                retry: 1,
            };
        }),
    });

    const keywordsByKey = new Map<string, string[]>();
    datasets.forEach((dataset, index) => {
        const keywords = cleanTerms(results[index]?.data?.keywords ?? dataset.keywords);
        if (keywords.length > 0) keywordsByKey.set(dataset.key, keywords);
    });
    return keywordsByKey;
}

export default usePublicDatasetKeywords;
