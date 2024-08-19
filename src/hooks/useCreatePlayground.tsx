import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '@/axios.config';
import { IProjectPipeline } from '@/models/Pipeline.model';
import { v4 as uuid } from 'uuid';
import useGetProjectById from '@hooks/useGetProjectById';
import { IProject } from '@/models/Project.model';
import useCreateInstance from './useCreateInstance';
import { removeUnwantedFields } from './useUpdatePlaygroundById';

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
    const { data, isLoading, isError } = useGetProjectById(projectId);
    return useMutation<AxiosResponse<{ status: string }>, AxiosError, undefined, undefined>({
        mutationFn: async () => {
            if (data === undefined || isLoading || isError || !data.group_id) throw new Error('no pipeline');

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
                description: `Playground: ${newId}`, // pipeline id
                groupId: data.group_id,
            });

            removeUnwantedFields(updatedPipeline);
            updatedPipeline.playgroundConfig!.playgrounds = [
                {
                    name: generatedPlaygroundName,
                    playgroundItems: [],
                    _id: newId,
                    instanceId: newInstance.data._id,
                    create_date: new Date().toISOString(),
                },
                ...updatedPipeline.playgroundConfig!.playgrounds,
            ];

            return axiosInstance.put(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}rule/order/${projectId}`,
                updatedPipeline
            );
        },
        onSuccess: (res) => {
            // this is the data body that was sent to the server during the update request.
            // if this is successful, then it's safe to update our data with that request
            const updatedPipeline = JSON.parse(res.config.data as string) as IProjectPipeline;

            const projectInCache = queryClient.getQueryData(['project', projectId]) as AxiosResponse<{
                count: number;
                projects: IProject[];
            }>;
            if (!projectInCache) return;
            const updatedProject: AxiosResponse<{ count: number; projects: IProject[] }> = {
                ...projectInCache,
                data: {
                    count: 1,
                    projects: [
                        {
                            ...projectInCache.data.projects[0],
                            pipelines: updatedPipeline,
                        },
                    ],
                },
            };
            queryClient.setQueryData(['project', projectId], updatedProject);
        },
    });
}

export default useCreatePlayground;
