import axiosInstance from '@/axios.config';
import { IProjectPipeline, IProjectPipelineGroup } from '@/models/Pipeline.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function updatePipelineWithNewPipelineGroup(pipeline: IProjectPipeline, pipelineGroup: IProjectPipelineGroup) {
    if (!pipeline.items) throw new Error('no pipeline items');
    const foundPipelineGroupToUpdateIndex = pipeline.items.findIndex((group) => group.id === pipelineGroup.id);
    if (foundPipelineGroupToUpdateIndex < 0) throw new Error('did not find pipeline to update');

    const updatedPipelineGroups = [...pipeline.items];
    updatedPipelineGroups[foundPipelineGroupToUpdateIndex] = pipelineGroup;
    const updatedPipeline: IProjectPipeline = {
        ...pipeline,
        items: updatedPipelineGroups,
    };

    updatedPipeline.items!.forEach((pipelineGroup) => {
        pipelineGroup.items?.forEach((rule) => {
            if (rule.rule) {
                delete rule.rule;
            }
        });
    });

    return updatedPipeline;
}

function useUpdateProjectGroupById() {
    const queryClient = useQueryClient();
    return useMutation<
        AxiosResponse<{ status: string }>,
        AxiosError,
        { projectId: string; pipelineGroup: IProjectPipelineGroup; pipeline: IProjectPipeline },
        [string]
    >({
        mutationFn: ({ projectId, pipelineGroup, pipeline }) => {
            try {
                const updatedPipeline = updatePipelineWithNewPipelineGroup(pipeline, pipelineGroup);

                // remove rule property, otherwise it will be saved in the DB.
                // we want rule to always be dynamically queried and added so that it is always up to date
                updatedPipeline.items!.forEach((pipelineGroup) => {
                    pipelineGroup.items!.forEach((rule) => {
                        if (rule.rule) {
                            delete rule.rule;
                        }
                    });
                });

                return axiosInstance.put(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}rule/order/${projectId}`,
                    updatedPipeline
                );
            } catch (err) {
                console.error(err);
                throw new Error('error updating pipeline');
            }
        },
        onSuccess: (_res, { projectId, pipelineGroup, pipeline }) => {
            const projectQueryData = queryClient.getQueryData(['rules', projectId]) as IProjectPipeline;

            if (!projectQueryData || !projectQueryData.items) return;

            const updatedPipeline = updatePipelineWithNewPipelineGroup(pipeline, pipelineGroup);

            queryClient.setQueryData(['rules', projectId], updatedPipeline);
        },
    });
}

export default useUpdateProjectGroupById;
