import axiosInstance from '@/axios.config';
import { IDataset } from '@/models/Dataset.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useGetDatasetById(datasetId?: string) {
    return useQuery<Promise<IDataset | null>, AxiosError, IDataset | null, [string, string | undefined]>({
        queryKey: ['dataset', datasetId],
        queryFn: async () => {
            const datasetReq = await axiosInstance.get<{ counts: number; datasets: IDataset[] }>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset?`,
                {
                    params: {
                        find: JSON.stringify({ _id: datasetId }),
                        populate: JSON.stringify([
                            {
                                path: 'datatype',
                                populate: {
                                    path: 'uis',
                                    model: 'UIs',
                                },
                            },
                            { path: 'project' },
                            { path: 'storage_config.project', model: 'Projects', select: 'name' },
                        ]),
                        limit: 1,
                    },
                }
            );

            if (datasetReq.data.datasets.length === 0) {
                return null;
            } else {
                // I assume that we will never receive more than one dataset from this API as we have set limit: .
                return datasetReq.data.datasets[0];
            }
        },
        enabled: !!datasetId,
    });
}

export default useGetDatasetById;
