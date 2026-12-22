import axiosInstance from '@/app/axios.config';
import { IProjectPipeline, IProjectPipelineGroup, IProjectPipelineGroupItem } from './Pipeline.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { projectQueries } from '@/domains/project/projectQueries';

// the client hydrates the rule property. We do not want this saved
// to the BE, so we remove it before saving
function removeUnwantedFields(pipeline: IProjectPipeline) {
    (pipeline.items || []).forEach((item) => {
        if (item.type === 'rule') {
            delete (item as IProjectPipelineGroupItem).rule; // dont want to save an object (if it exists), just the id
        } else {
            ((item as IProjectPipelineGroup).items || []).forEach((nestedItem) => {
                delete nestedItem.rule;
            });
        }
    });
    return pipeline;
}

function useUpdateProjectPipelines() {
    const queryClient = useQueryClient();
    return useMutation<{ status: string }, AxiosError, { projectId: string; pipeline: IProjectPipeline }, [string]>({
        mutationFn: async ({ projectId, pipeline }) => {
            try {
                const updatedPipeline = removeUnwantedFields(pipeline);

                const res = await axiosInstance.put<{ status: string }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}rule/order/${projectId}`,
                    updatedPipeline
                );
                return res.data;
            } catch (err) {
                console.error(err);
                throw new Error('error updating pipeline');
            }
        },
        onSuccess: (_, { projectId }) => {
            const queryKey = projectQueries.detail(projectId).queryKey;
            const projectInCache = queryClient.getQueryData(queryKey);
            if (!projectInCache) return;

            queryClient.invalidateQueries({ queryKey });
        },
    });
}

export default useUpdateProjectPipelines;
