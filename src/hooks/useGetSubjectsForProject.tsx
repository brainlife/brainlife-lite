import axiosInstance from '@/axios.config';
import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useGetSubjectsForProject(projectId?: string) {
    return useQuery<AxiosResponse<string[]>, AxiosError, string[], [string, string | undefined]>({
        queryKey: ['subjects', projectId],
        queryFn: () => {
            return axiosInstance.get<string[]>(`${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/distinct`, {
                params: {
                    find: JSON.stringify({
                        removed: false,
                        project: projectId,
                    }),
                    distinct: 'meta.subject',
                },
            });
        },
        enabled: !!projectId,
        select: (data) => data.data,
    });
}

export default useGetSubjectsForProject;
