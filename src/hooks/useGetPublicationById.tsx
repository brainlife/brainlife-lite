import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '@/axios.config';
import { IPublication } from '@models/Publication.model';

function useGetPublicationById(publicationId: string | undefined) {
    return useQuery<
        AxiosResponse<{
            count: number;
            pubs: IPublication[];
        }>,
        AxiosError,
        IPublication | undefined,
        [string, string | undefined]
    >({
        queryKey: ['publication', publicationId],
        queryFn: async () => {
            if (!publicationId) return null;

            const isObjectId = /^[a-f\d]{24}$/i.test(publicationId);

            // For true ObjectId route params, resolve by _id first.
            if (isObjectId) {
                try {
                    const idRes = await axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}pub`, {
                        params: {
                            find: JSON.stringify({ _id: publicationId }),
                            populate: 'project releases.apps.app groups.apps',
                            deref_contacts: true,
                            limit: 1,
                        },
                    });
                    const idHit = idRes.data.pubs?.[0];
                    if (idHit) return idHit;
                } catch {
                    // continue to DOI / slug lookup
                }
            }

            // Support /pubs/:doi style resolution.
            try {
                const doiRes = await axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}pub`, {
                    params: {
                        find: JSON.stringify({ doi: publicationId }),
                        populate: 'project releases.apps.app groups.apps',
                        deref_contacts: true,
                        limit: 1,
                    },
                });
                const doiHit = doiRes.data.pubs?.[0];
                if (doiHit) return doiHit;
            } catch {
                // keep trying slug fallback
            }

            // Support slug URLs.
            try {
                const slugRes = await axiosInstance.get(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}pub/by-slug/${encodeURIComponent(publicationId)}`,
                    {
                        params: {
                            populate: 'project releases groups.apps',
                            deref_contacts: true,
                        },
                    }
                );
                return slugRes.data ?? null;
            } catch {
                return null;
            }
        },
        enabled: !!publicationId,
    });
}

export default useGetPublicationById;
