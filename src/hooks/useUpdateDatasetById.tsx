import axiosInstance from '@/axios.config';
import { IDataset } from '@/models/Dataset.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useUpdateDatasetById() {
    const queryClient = useQueryClient();
    return useMutation<AxiosResponse<IDataset>, AxiosError, { dataset: Partial<IDataset>; projectId: string }, unknown>(
        {
            mutationFn: ({ dataset }) => {
                if (!dataset?._id) throw new Error('Dataset id is required');
                return axiosInstance.put<IDataset>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/${dataset._id}`,
                    dataset
                );
            },
            onSuccess: (res, { projectId }) => {
                const resUpdate: IDataset = {
                    tags: res.data.tags,
                    meta: res.data.meta,
                    desc: res.data.desc,
                };

                // 1. update the useGetDatasetForProject cache
                const projectDatasetsQueryData = queryClient.getQueryData(['dataset', projectId, undefined]) as {
                    count: number;
                    size: number;
                    datasets: IDataset[];
                };
                if (projectDatasetsQueryData) {
                    const datasetsQueryUpdate = [...projectDatasetsQueryData.datasets];
                    const index = datasetsQueryUpdate.findIndex((d) => d?._id === res.data?._id);
                    if (index < 0) return;
                    datasetsQueryUpdate[index] = {
                        ...datasetsQueryUpdate[index],
                        ...resUpdate,
                    };
                    queryClient.setQueryData(['dataset', projectId, undefined], {
                        ...projectDatasetsQueryData,
                        data: {
                            ...projectDatasetsQueryData,
                            datasets: datasetsQueryUpdate,
                        },
                    });
                }

                // 2. update the useGetDatasetById cache
                const datasetQueryData = queryClient.getQueryData(['dataset', res.data._id]) as IDataset;
                if (datasetQueryData) {
                    const datasetQueryUpdate = {
                        ...datasetQueryData,
                        ...resUpdate,
                    } as IDataset;
                    queryClient.setQueryData(['dataset', res.data._id], datasetQueryUpdate);
                }
            },
        }
    );
}

export default useUpdateDatasetById;
