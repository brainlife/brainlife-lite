import axiosInstance from '@/axios.config';
import { ICollection } from '@/models/Collection.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useGetDataladCollections(
    options: { staleTime?: number; refetchOnWindowFocus?: boolean; enabled?: boolean } = {}
) {
    return useQuery<ICollection[], AxiosError, ICollection[]>({
        queryKey: ['collections'],
        ...options,
        // Keep the shared catalog request alive across navigation/development remounts.
        queryFn: async () => {
            const res = await axiosInstance.get<ICollection[]>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}datalad/datasets`,
                {
                    timeout: 30_000,
                    params: {
                        find: JSON.stringify({
                            removed: false,
                            path: { $not: { $regex: '^OpenNeuroDatasets/' } },
                        }),
                        select: 'path name dataset_description stats version create_date',
                        sort: '-create_date',
                        limit: 0,
                    },
                }
            );

            res.data.forEach((collection) => {
                if (!collection.dataset_description) collection.dataset_description = {};
                if (!collection.dataset_description.Name) collection.dataset_description.Name = 'Untitled';
            });

            return res.data;
        },
    });
}

export default useGetDataladCollections;
