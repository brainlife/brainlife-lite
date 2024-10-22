import axiosInstance from '@/axios.config';
import {
    IProjectPipeline,
    IProjectPipelineGroup,
    IProjectPipelineGroupItem,
    IProjectPipelinePlayground,
    IProjectPipelinePlaygroundGroup,
    IProjectPipelinePlaygroundItem,
} from '@/models/Pipeline.model';
import { IProject } from '@/models/Project.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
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
        AxiosResponse<{ status: string }>,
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

                return axiosInstance.put(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}rule/order/${projectId}`,
                    updatedPipeline
                );
            } catch (err) {
                console.error(err);
                throw new Error('error updating pipeline');
            }
        },
        onSuccess: (res, { projectId }) => {
            // this is the data body that was sent to the server during the update request.
            // if this is successful, then it's safe to update our data with that request
            const updatedPipeline = JSON.parse(res.config.data as string) as IProjectPipeline;

            const projectInCache = queryClient.getQueryData(['project', projectId]) as IProject;
            if (!projectInCache) return;
            const updatedProject: IProject = {
                ...projectInCache,
                pipelines: updatedPipeline,
            };
            queryClient.setQueryData(['project', projectId], updatedProject);
        },
    });
}

export default useUpdatePipelineGroupById;
