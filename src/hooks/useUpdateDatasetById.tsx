import axiosInstance from '@/axios.config';
import { IDataset } from '@/models/Dataset.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { datasetQueries, IDatasetDetail } from './datasetQueries';

function useUpdateDatasetById() {
    const queryClient = useQueryClient();
    return useMutation<IDataset, AxiosError, { dataset: Partial<IDataset>; projectId: string }, unknown>({
        mutationFn: async ({ dataset }) => {
            if (!dataset?._id) throw new Error('Dataset id is required');
            const res = await axiosInstance.put<IDataset>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/${dataset._id}`,
                dataset
            );
            return res.data;
        },
        onSuccess: (res, { projectId }) => {
            const resUpdate: Pick<IDataset, 'tags' | 'meta' | 'desc'> = {
                tags: res.tags,
                meta: res.meta,
                desc: res.desc,
            };

            // 1. update the useGetDatasetForProject cache
            const projectDatasetsQueryData = queryClient.getQueryData(
                datasetQueries.project.id(projectId, undefined).queryKey
            );
            if (projectDatasetsQueryData) {
                const datasetsQueryUpdate = [...projectDatasetsQueryData.datasets];
                const index = datasetsQueryUpdate.findIndex((d) => d?._id === res?._id);
                if (index < 0) return;
                datasetsQueryUpdate[index] = {
                    ...datasetsQueryUpdate[index],
                    ...resUpdate,
                };
                queryClient.setQueryData(datasetQueries.project.id(projectId, undefined).queryKey, {
                    ...projectDatasetsQueryData,
                    datasets: datasetsQueryUpdate,
                });
                queryClient.invalidateQueries({
                    queryKey: [...datasetQueries.project.root(), 'paginated', projectId],
                });
            }

            // 2. update the datasetQueries.detail cache
            const datasetQueryData = queryClient.getQueryData(datasetQueries.detail(res?._id).queryKey);
            if (datasetQueryData) {
                const updatedDetail: IDatasetDetail = {
                    ...datasetQueryData,
                    ...resUpdate,
                };
                queryClient.setQueryData(datasetQueries.detail(res?._id).queryKey, updatedDetail);
            }
        },
    });
}

export default useUpdateDatasetById;
