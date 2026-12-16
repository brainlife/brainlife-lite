import { fileQueries, IFileReferenceDataset, IFileReferencesResponse } from '@/domains/taskFile/fileQueries';
import { useQueries } from '@tanstack/react-query';

/** Merges per-path answers, counting a data object once even when several selected paths point to it. */
export function combineFileReferences(responses: (IFileReferencesResponse | undefined)[]): IFileReferencesResponse {
    const byId = new Map<string, IFileReferenceDataset>();
    for (const response of responses) {
        for (const dataset of response?.datasets ?? []) {
            if (!byId.has(dataset._id)) byId.set(dataset._id, dataset);
        }
    }
    const datasets = [...byId.values()];
    return { count: datasets.length, datasets };
}

/** Larger selections are not looked up, so selecting many files never sends many requests. */
export const MAX_REFERENCE_LOOKUPS = 25;

/** Data objects that point to any of the given project storage paths. */
function useFileReferences(projectId: string | undefined, paths: string[]) {
    const lookedUp = paths.length > MAX_REFERENCE_LOOKUPS ? [] : paths;
    return useQueries({
        queries: lookedUp.map((path) => fileQueries.references(projectId, path)),
        combine: (results) => combineFileReferences(results.map((result) => result.data)),
    });
}

export default useFileReferences;
