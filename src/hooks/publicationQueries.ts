import axiosInstance from '@/axios.config';
import { IPublication } from '@models/Publication.model';
import { queryOptions } from '@tanstack/react-query';

export const publicationQueries = {
    all: () => ['publications'] as const,
    list: () =>
        queryOptions({
            queryKey: [...publicationQueries.all()],
            queryFn: async () => {
                const res = await axiosInstance.get<{ count: number; pubs: IPublication[] }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}pub`
                );
                return res.data;
            },
        }),
    byProjectId: (projectId: string | undefined) =>
        queryOptions({
            queryKey: [...publicationQueries.all(), projectId],
            queryFn: async () => {
                const res = await axiosInstance.get<{ count: number; pubs: IPublication[] }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}pub`,
                    {
                        params: {
                            find: JSON.stringify({ project: projectId }),
                            populate: 'project',
                        },
                    }
                );
                return res.data;
            },
            enabled: !!projectId,
        }),
    details: () => [...publicationQueries.all(), 'details'] as const,
    detail: (publicationId: string | undefined) =>
        queryOptions({
            queryKey: [...publicationQueries.details(), publicationId],
            queryFn: async () => {
                const res = await axiosInstance.get<{ count: number; pubs: IPublication[] }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}pub`,
                    {
                        params: {
                            find: JSON.stringify({ _id: publicationId }),
                            populate: 'releases.apps.app',
                        },
                    }
                );

                return res.data.pubs[0] ?? null;
            },
            enabled: !!publicationId,
        }),
    containingNotebooks: () =>
        queryOptions({
            queryKey: [...publicationQueries.all(), 'notebooks'],
            queryFn: async () => {
                const res = await axiosInstance.get<{ count: number; pubs: IPublication[] }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}pub`,
                    {
                        params: {
                            find: JSON.stringify({
                                releases: {
                                    $ne: [],
                                },
                                'releases.gaarchives': {
                                    $ne: [],
                                },
                            }),
                            select: 'releases name authors',
                        },
                    }
                );
                return res.data;
            },
        }),
};
