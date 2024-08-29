import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '@/axios.config';
import { IProject } from '@models/Project.model';
import { useQuery } from '@tanstack/react-query';

function useGetProjectById(projectId: string | undefined) {
    return useQuery<
        AxiosResponse<{ count: number; projects: IProject[] }> | null,
        AxiosError,
        IProject | null,
        ['project', string | undefined]
    >({
        queryKey: ['project', projectId],
        queryFn: async () => {
            const response = await axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}project`, {
                params: {
                    find: JSON.stringify({ _id: projectId }),
                    populate: 'stats.apps.app',
                },
            });
            return response || null;
        },
        select: (data) => {
            if (!data) return null;
            const projects = data.data.projects;
            if (projects.length > 0) {
                return projects[0];
            } else {
                return null;
            }
        },
    });
}

export default useGetProjectById;
