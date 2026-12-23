import axiosInstance from '@/app/axios.config';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { datasetQueries } from '@/domains/dataset/datasetQueries';

function useCopyCollectionToProject() {
    const queryClient = useQueryClient();
    return useMutation<
        unknown,
        AxiosError,
        { collectionId: string; projectId: string; datatypeIds: string[] },
        unknown
    >({
        mutationFn: async ({ collectionId, projectId, datatypeIds }) => {
            const res = await axiosInstance.post<unknown>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}datalad/import/${collectionId}`,
                {
                    project: projectId,
                    datatypes: datatypeIds,
                }
            );
            return res.data;
        },
        onSuccess: (_res, { projectId }) => {
            // we use the enabled flag to make sure the query does not run when there is no projectId. The result is that
            // invalidateQueries does not work: https://github.com/TanStack/query/issues/947 .
            // we can resolve this issue by removing the query from the cache
            queryClient.removeQueries({ queryKey: datasetQueries.project.id(projectId, undefined).queryKey });
            queryClient.invalidateQueries({
                queryKey: [...datasetQueries.project.root(), 'paginated', projectId],
            });
            queryClient.invalidateQueries({ queryKey: datasetQueries.project.count(projectId).queryKey });
        },
    });
}

export default useCopyCollectionToProject;
