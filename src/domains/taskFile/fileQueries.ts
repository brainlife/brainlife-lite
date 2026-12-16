import axiosInstance from '@/app/axios.config';
import { queryOptions } from '@tanstack/react-query';

/** A data object whose files point to a project storage path. */
export interface IFileReferenceDataset {
    _id: string;
    datatype: string;
    desc?: string;
}

export interface IFileReferencesResponse {
    count: number;
    datasets: IFileReferenceDataset[];
}

export const fileQueries = {
    all: () => ['files'],
    /** Data objects that point to `path` (a file, a folder, or a parent of a registered file) in the project storage. */
    references: (projectId: string | undefined, path: string) => {
        // Folders are listed with a trailing slash; the warehouse matches the path itself and everything under it.
        const normalizedPath = path.replace(/\/+$/, '');
        return queryOptions({
            queryKey: [...fileQueries.all(), projectId, 'references', normalizedPath],
            queryFn: async ({ signal }) => {
                const res = await axiosInstance.get<IFileReferencesResponse>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}files/${projectId}/references`,
                    { params: { path: normalizedPath }, signal }
                );
                return res.data;
            },
            enabled: !!projectId && !!normalizedPath,
            staleTime: 30_000,
        });
    },
};
