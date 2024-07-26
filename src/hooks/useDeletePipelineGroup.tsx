import { useMutation, useQueryClient } from '@tanstack/react-query';
import useGetPipelinesByProjectId from '@hooks/useGetPipelinesByProjectId';
import { AxiosError, AxiosResponse } from 'axios';
import { IProjectPipeline } from '@models/Pipeline.model';
import axiosInstance from '@/axios.config';

export enum PIPELINE_ERRORS {
    NOT_EMPTY = 'pipeline group is not empty',
}

function useDeletePipelineGroup(projectId: string | undefined) {
    const queryClient = useQueryClient();
    const { data, isLoading, isError } = useGetPipelinesByProjectId(projectId);
    return useMutation<AxiosResponse<{ status: string }>, AxiosError, string, undefined>({
        mutationFn: (pipelineGroupId: string) => {
            if (!data || !data.items || isLoading || isError) throw new Error('no pipeline');
            const thisPipelineGroup = data.items!.find((item) => item.id === pipelineGroupId);
            if (!thisPipelineGroup) throw new Error('no pipeline group found');
            if (thisPipelineGroup.items!.length > 0) throw new Error(PIPELINE_ERRORS.NOT_EMPTY);

            const updatedPipeline: IProjectPipeline = {
                ...data,
                items: [...data.items!.filter((pipelineGroup) => pipelineGroup.id !== pipelineGroupId)],
            };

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
        },
        onSuccess: (res) => {
            // this is what was the dat body that sent to the server
            const updatedPipeline = JSON.parse(res.config.data as string) as IProjectPipeline;
            queryClient.setQueryData(['rules', projectId], updatedPipeline);
        },
    });
}

export default useDeletePipelineGroup;
