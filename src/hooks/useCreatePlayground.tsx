import axiosInstance from '@/axios.config';
import { IProjectPipeline } from '@/models/Pipeline.model';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { v4 as uuid } from 'uuid';
import { projectQueries } from './projectQueries';
import useCreateInstance from './useCreateInstance';
import { removeUnwantedFields } from './useUpdatePipelineGroupById';

function generateNewPlaygroundName(pipeline: IProjectPipeline | undefined | null) {
    let name = 'Untitled Playground';
    let index = 1;
    while ((pipeline?.playgroundConfig?.playgrounds || []).some((playground) => playground.name === name)) {
        name = `Untitled Playground (${index++})`;
    }
    return name;
}

function useCreatePlayground(projectId: string | undefined) {
    const { mutateAsync } = useCreateInstance();
    const queryClient = useQueryClient();
    const { data, isLoading, isError } = useQuery(projectQueries.detail(projectId));
    return useMutation<{ status: string }, AxiosError, undefined, undefined>({
        mutationFn: async () => {
            if (!data || isLoading || isError || !data.group_id) throw new Error('no pipeline');

            const newId = uuid();
            const generatedPlaygroundName = generateNewPlaygroundName(data.pipelines);

            let updatedPipeline: IProjectPipeline;
            if (!data.pipelines) {
                // there is no pipeline defined, we need to create one
                updatedPipeline = {
                    items: [],
                    type: 'group',
                    name: '',
                    playgroundConfig: {
                        playgrounds: [],
                    },
                };
            } else {
                const playgroundConfig = data.pipelines.playgroundConfig
                    ? data.pipelines.playgroundConfig
                    : { playgrounds: [] };

                updatedPipeline = {
                    ...data.pipelines,
                    playgroundConfig: { ...playgroundConfig },
                };
            }

            const newInstance = await mutateAsync({
                description: `${generatedPlaygroundName} - (Playground ID: ${newId})`, // playground id
                groupId: data.group_id,
            });

            removeUnwantedFields(updatedPipeline);
            updatedPipeline.playgroundConfig!.playgrounds = [
                {
                    name: generatedPlaygroundName,
                    playgroundItems: [],
                    _id: newId,
                    instanceId: newInstance._id,
                    create_date: new Date().toISOString(),
                },
                ...updatedPipeline.playgroundConfig!.playgrounds,
            ];

            const res = await axiosInstance.put(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}rule/order/${projectId}`,
                updatedPipeline
            );
            return res.data;
        },
        onSuccess: () => {
            const queryKey = projectQueries.detail(projectId).queryKey;

            // We need to reconstruct the updated pipeline from the current data
            const projectInCache = queryClient.getQueryData(queryKey);
            if (!projectInCache) return;

            // The pipeline should already be updated in the cache from the mutation
            // We just need to ensure the cache is properly updated
            queryClient.invalidateQueries({ queryKey: queryKey });
        },
    });
}

export default useCreatePlayground;
