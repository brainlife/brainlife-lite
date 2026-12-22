import { ICollection } from '@/domains/collection/Collection.model';
import { queryOptions } from '@tanstack/react-query';
import plainHttp from '@/lib/plainHttp';

export function openNeuroSnapshotKey(collection: Pick<ICollection, 'path' | 'version'>) {
    const [, id, pathVersion] = collection.path.split('/');
    const version = collection.version || pathVersion;
    return collection.path.startsWith('OpenNeuro/') && id && version ? `${id}/${version}` : undefined;
}

export function openNeuroSizesQuery(collections: ICollection[]) {
    return queryOptions({
        queryKey: ['openneuro', 'snapshot-sizes-v2'],
        queryFn: async (): Promise<Record<string, number>> => {
            const keys = [...new Set(collections.map(openNeuroSnapshotKey).filter((key): key is string => !!key))];
            const sizes: Record<string, number> = {};
            // Bound server work and request size; fetch only summary bytes, never file lists.
            for (let start = 0; start < keys.length; start += 25) {
                const batch = keys.slice(start, start + 25);
                const fields = batch.map((key, index) => {
                    const [id, tag] = key.split('/');
                    return `s${index}: snapshot(datasetId: ${JSON.stringify(id)}, tag: ${JSON.stringify(tag)}) { summary { size } }`;
                });
                const response = await plainHttp.post<{
                    data?: Record<string, { summary?: { size?: number } | null } | null>;
                    errors?: { message: string }[];
                }>('https://openneuro.org/crn/graphql', { query: `{ ${fields.join(' ')} }` }, { timeout: 30_000 });
                if (
                    response.data.errors?.some(
                        (error) =>
                            !/^Not Found$|^You do not have access to read this dataset\.$|^Dataset \S+ (?:does not exist\.|has been deleted\. Reason:)/.test(
                                error.message
                            )
                    ) ||
                    !response.data.data
                ) {
                    throw new Error('OpenNeuro snapshot sizes could not be loaded');
                }
                batch.forEach((key, index) => {
                    const size = response.data.data?.[`s${index}`]?.summary?.size;
                    if (typeof size === 'number' && Number.isFinite(size) && size >= 0) sizes[key] = size;
                });
            }
            return sizes;
        },
        staleTime: 24 * 60 * 60 * 1000,
        gcTime: 24 * 60 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: 1,
    });
}
