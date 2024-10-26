import axiosInstance from '@/axios.config';
import { ICollection } from '@/models/Collection.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useGetDataladCollectionByCollectionId(collectionId: string | undefined) {
    return useQuery<ICollection | null, AxiosError, ICollection, [string, string | undefined]>({
        queryKey: ['collections', collectionId],
        queryFn: async () => {
            const res = await axiosInstance.get<ICollection[]>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}datalad/datasets`,
                {
                    params: {
                        find: JSON.stringify({
                            removed: false,
                            _id: collectionId,
                        }),
                        sort: '-create_date',
                        limit: 0,
                    },
                }
            );

            if (res.data.length === 0) return null;
            else return res.data[0];
        },
        enabled: !!collectionId,
    });
}

export default useGetDataladCollectionByCollectionId;
