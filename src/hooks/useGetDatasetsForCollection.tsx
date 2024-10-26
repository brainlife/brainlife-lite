import axiosInstance from '@/axios.config';
import { ICollectionDataset } from '@/models/Dataset.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useGetDatasetsForCollection(collectionId?: string) {
    return useQuery<
        AxiosResponse<ICollectionDataset[]>,
        AxiosError,
        ICollectionDataset[],
        [string, string | undefined, string]
    >({
        queryKey: ['collections', collectionId, 'datasets'],
        queryFn: () => {
            return axiosInstance.get<ICollectionDataset[]>(`${import.meta.env.VITE_WAREHOUSE_API_URL}datalad/items`, {
                params: {
                    find: JSON.stringify({
                        dldataset: collectionId,
                    }),
                    select: 'dataset.meta.subject dataset.meta.session dataset.desc dataset.datatype dataset.datatype_tags dataset.tags',
                    sort: 'dataset.meta.subject',
                    limit: 0,
                },
            });
        },
        enabled: !!collectionId,
        select: (data) => data.data,
    });
}

export default useGetDatasetsForCollection;
