import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '@/axios.config';
import { IPublication } from '@models/Publication.model';
import { useQuery } from '@tanstack/react-query';

/**
 * retrieves all published notebooks
 */
function useGetPublicationsContainingNotebooks() {
    return useQuery<
        AxiosResponse<{
            count: number;
            pubs: IPublication[];
        }>,
        AxiosError,
        { count: number; pubs: IPublication[] },
        [string, string]
    >({
        queryKey: ['publications', 'notebooks'],
        queryFn: async () => {
            const res = await axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}pub`, {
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
            });
            return res.data;
        },
    });
}

export default useGetPublicationsContainingNotebooks;
