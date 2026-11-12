import axiosInstance from '@/axios.config';
import { IPublication, IPublicationDetail } from '@models/Publication.model';
import { QueryKey, UseQueryOptions, queryOptions } from '@tanstack/react-query';

export interface IPublicationsResponse {
    count: number;
    pubs: IPublication[];
}

export type PublicationsQuery<TQueryKey extends QueryKey = QueryKey> = UseQueryOptions<
    IPublicationsResponse,
    Error,
    IPublicationsResponse,
    TQueryKey
>;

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
    byUserId: (userId: string | undefined) =>
        queryOptions({
            queryKey: [...publicationQueries.all(), 'byUserId', userId],
            queryFn: async () => {
                const res = await axiosInstance.get<{ count: number; pubs: IPublication[] }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}pub`,
                    {
                        params: {
                            find: JSON.stringify({
                                $or: [{ authors: userId }, { contributors: userId }, { user_id: userId }],
                            }),
                            sort: '-create_date',
                            limit: 0,
                        },
                    }
                );
                return res.data;
            },
            enabled: !!userId,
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
                if (!publicationId) return null;

                const populate = 'project releases.apps.app groups.apps';
                const requestByField = async (field: '_id' | 'doi') => {
                    const res = await axiosInstance.get<{ count: number; pubs: IPublicationDetail[] }>(
                        `${import.meta.env.VITE_WAREHOUSE_API_URL}pub`,
                        {
                            params: {
                                find: JSON.stringify({ [field]: publicationId }),
                                populate,
                                deref_contacts: true,
                                limit: 1,
                            },
                        }
                    );

                    return res.data.pubs[0] ?? null;
                };

                if (/^[a-f\d]{24}$/i.test(publicationId)) {
                    const publicationById = await requestByField('_id');
                    if (publicationById) return publicationById;
                }

                const publicationByDoi = await requestByField('doi');
                if (publicationByDoi) return publicationByDoi;

                try {
                    const res = await axiosInstance.get<IPublicationDetail>(
                        `${import.meta.env.VITE_WAREHOUSE_API_URL}pub/by-slug/${encodeURIComponent(publicationId)}`,
                        {
                            params: {
                                populate,
                                deref_contacts: true,
                            },
                        }
                    );

                    return res.data ?? null;
                } catch {
                    return null;
                }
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
