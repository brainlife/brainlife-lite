import axiosInstance from '@/axios.config';
import { IDataset } from '@/models/Dataset.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useCopyDatasetsToProject() {
    const queryClient = useQueryClient();
    return useMutation<AxiosResponse, AxiosError, { datasetIds: string[]; projectToCopyTo: string }, unknown>({
        mutationFn: ({ datasetIds, projectToCopyTo }) =>
            axiosInstance.post<IDataset[]>(`${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/copy`, {
                dataset_ids: datasetIds,
                project: projectToCopyTo,
            }),
        onSuccess: (_res, { projectToCopyTo }) => {
            // we use the enabled flag to make sure the query does not run when there is no projectId. The result is that
            // invalidateQueries does not work: https://github.com/TanStack/query/issues/947 .
            // we can resolve this issue by removing the query from the cache
            queryClient.removeQueries({ queryKey: ['dataset', projectToCopyTo, undefined] });
        },
    });
}

export default useCopyDatasetsToProject;
