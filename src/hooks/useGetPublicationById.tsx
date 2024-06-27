import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '../axios.config';
import { IPublication } from '../models/Publication.model';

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
        queryFn: () => {
            return axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}pub`, {
                params: {
                    find: JSON.stringify({ _id: publicationId }),
                    populate: 'releases.apps.app',
                },
            });
        },
        select: (data) => {
            const publicationsObject = data.data;
            if (publicationsObject.count < 1 || publicationsObject.pubs.length < 1) {
                return undefined;
            } else {
                return publicationsObject.pubs[0];
            }
        },
        enabled: !!publicationId,
    });
}

export default useGetPublicationById;
