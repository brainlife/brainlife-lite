import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '../axios.config';
import { IProject } from '../models/Project.model';
import { useQuery } from '@tanstack/react-query';

function useGetProjectById(projectId: string | undefined) {
    return useQuery<
        AxiosResponse<{ count: number; projects: IProject[] }>,
        AxiosError,
        IProject | undefined,
        ['project', string | undefined]
    >({
        queryKey: ['project', projectId],
        queryFn: () => {
            return axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}project`, {
                params: {
                    find: JSON.stringify({ _id: projectId }),
                    populate: 'stats.apps.app',
                },
            });
        },
        select: (data) => {
            const projects = data.data.projects;
            if (projects.length > 0) {
                return projects[0];
            } else {
                return undefined;
            }
        },
    });
}

export default useGetProjectById;
