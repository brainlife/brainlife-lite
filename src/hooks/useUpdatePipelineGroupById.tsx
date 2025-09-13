import axiosInstance from '@/axios.config';
import {
    IProjectPipeline,
    IProjectPipelineGroup,
    IProjectPipelineGroupItem,
    IProjectPipelinePlayground,
    IProjectPipelinePlaygroundGroup,
    IProjectPipelinePlaygroundItem,
} from '@/models/Pipeline.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { projectQueries } from './projectQueries';
import useUpdateInstanceById from './useUpdateInstanceById';

// the client hydrates the rule and instance property. We do not want this saved
// to the BE, so we remove it before saving
export function removeUnwantedFields(pipeline: IProjectPipeline) {
    (pipeline.items || []).forEach((item) => {
        if (item.type === 'rule') {
            delete (item as IProjectPipelineGroupItem).rule; // dont want to save an object (if it exists), just the id
        } else {
            ((item as IProjectPipelineGroup).items || []).forEach((item) => {
                delete item.rule;
            });
        }
    });

    (pipeline.playgroundConfig?.playgrounds || []).forEach((playground) => {
        if (playground.instance) delete playground.instance;
        (playground.playgroundItems || []).forEach((playgroundItem) => {
            if (playgroundItem.type === 'task') {
                delete (playgroundItem as IProjectPipelinePlaygroundItem).task;
            } else {
                ((playgroundItem as IProjectPipelinePlaygroundGroup).items || []).forEach((item) => {
                    delete item.task;
                });
            }
        });
    });
    return pipeline;
}

function updatePlaygroundHelper(pipeline: IProjectPipeline, playground: IProjectPipelinePlayground) {
    if (!pipeline.items) throw new Error('no playground items');
    const foundPlaygroundToUpdateIndex = (pipeline.playgroundConfig?.playgrounds || []).findIndex(
        (existingPlayground) => existingPlayground._id === playground._id
    );
    if (foundPlaygroundToUpdateIndex < 0) throw new Error('did not find playground to update');

    const updatedPlaygrounds = [...(pipeline.playgroundConfig?.playgrounds || [])];
    updatedPlaygrounds[foundPlaygroundToUpdateIndex] = playground;
    const updatedPipeline: IProjectPipeline = {
        ...pipeline,
        playgroundConfig: {
            ...pipeline.playgroundConfig,
            playgrounds: updatedPlaygrounds,
        },
    };

    removeUnwantedFields(updatedPipeline);
    return updatedPipeline;
}

function useUpdatePipelineGroupById() {
    const queryClient = useQueryClient();
    const { mutateAsync } = useUpdateInstanceById();
    return useMutation<
        { status: string },
        AxiosError,
        { projectId: string; playground: IProjectPipelinePlayground | undefined; pipeline: IProjectPipeline },
        [string]
    >({
        mutationFn: async ({ projectId, playground, pipeline }) => {
            try {
                let updatedPipeline = pipeline;
                if (playground) {
                    updatedPipeline = updatePlaygroundHelper(pipeline, playground);
                    await mutateAsync({
                        _id: playground.instanceId,
                        desc: `${playground.name} - (Playground ID: ${playground._id})`,
                    });
                }

                removeUnwantedFields(updatedPipeline);

                // const abc = { ...updatedPipeline };
                // abc.items = [
                //     { id: '0', type: 'rule', ruleId: '66f85be9774d6f044d2090cd' },
                //     { id: '1', type: 'rule', ruleId: '66f85be9774d6f044d2090ca' },
                //     { id: '2', type: 'rule', ruleId: '66f85be9774d6f044d2090c6' },
                //     { id: '3', type: 'rule', ruleId: '66f85be9774d6f044d2090c2' },
                //     { id: '4', type: 'rule', ruleId: '66f85be9774d6f044d2090be' },
                // ];

                const res = await axiosInstance.put(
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
            // We need to reconstruct the updated pipeline from the current data
            const projectInCache = queryClient.getQueryData(queryKey);
            if (!projectInCache) return;

            // The pipeline should already be updated in the cache from the mutation
            // We just need to ensure the cache is properly updated
            queryClient.invalidateQueries({ queryKey });
        },
    });
}

export default useUpdatePipelineGroupById;
