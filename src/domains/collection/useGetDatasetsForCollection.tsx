import axiosInstance from '@/app/axios.config';
import { ICollectionDataset } from '@/domains/dataset/Dataset.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useGetDatasetsForCollection(collectionId?: string) {
    return useQuery<ICollectionDataset[], AxiosError, ICollectionDataset[], [string, string | undefined, string]>({
        queryKey: ['collections', collectionId, 'datasets'],
        queryFn: async () => {
            const res = await axiosInstance.get<ICollectionDataset[]>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}datalad/items`,
                {
                    params: {
                        find: JSON.stringify({
                            dldataset: collectionId,
                        }),
                        select: 'dataset.meta.subject dataset.meta.session dataset.desc dataset.datatype dataset.datatype_tags dataset.tags',
                        sort: 'dataset.meta.subject',
                        limit: 0,
                    },
                }
            );
            return res.data;
        },
        enabled: !!collectionId,
    });
}

export default useGetDatasetsForCollection;
