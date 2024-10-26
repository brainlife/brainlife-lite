import axiosInstance from '@/axios.config';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useCopyCollectionToProject() {
    const queryClient = useQueryClient();
    return useMutation<
        AxiosResponse,
        AxiosError,
        { collectionId: string; projectId: string; datatypeIds: string[] },
        unknown
    >({
        mutationFn: ({ collectionId, projectId, datatypeIds }) =>
            axiosInstance.post(`${import.meta.env.VITE_WAREHOUSE_API_URL}datalad/import/${collectionId}`, {
                project: projectId,
                datatypes: datatypeIds,
            }),
        onSuccess: (_res, { projectId }) => {
            // we use the enabled flag to make sure the query does not run when there is no projectId. The result is that
            // invalidateQueries does not work: https://github.com/TanStack/query/issues/947 .
            // we can resolve this issue by removing the query from the cache
            queryClient.removeQueries({ queryKey: ['dataset', projectId, undefined] });
        },
    });
}

export default useCopyCollectionToProject;
