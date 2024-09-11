import axiosInstance from '@/axios.config';
import { IProjectPipelineRule } from '@/models/Pipeline.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useGetRulesForProject(projectId?: string) {
    return useQuery<
        AxiosResponse<{ count: number; rules: IProjectPipelineRule[] }>,
        AxiosError,
        { count: number; rules: IProjectPipelineRule[] },
        [string, string | undefined]
    >({
        queryKey: ['rules', projectId],
        queryFn: () => {
            return axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}rule`, {
                params: {
                    find: JSON.stringify({
                        project: projectId,
                    }),
                    populate: 'app',
                    sort: 'create_date',
                    limit: 1000,
                },
            });
        },
        select: (data) => data.data,
        enabled: !!projectId,
    });
}

export default useGetRulesForProject;
