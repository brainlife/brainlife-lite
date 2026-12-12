import axiosInstance from '@/app/axios.config';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useGetSubjectsForProject(projectId?: string) {
    return useQuery<string[], AxiosError, string[], [string, string | undefined]>({
        queryKey: ['subjects', projectId],
        queryFn: async () => {
            const res = await axiosInstance.get<string[]>(`${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/distinct`, {
                params: {
                    find: JSON.stringify({
                        removed: false,
                        project: projectId,
                    }),
                    distinct: 'meta.subject',
                },
            });
            return res.data;
        },
        enabled: !!projectId,
    });
}

export default useGetSubjectsForProject;
