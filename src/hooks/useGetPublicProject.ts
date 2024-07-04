import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '../axios.config';
import { IProject } from '../models/Project.model';
import { getAuth } from '../Auth';

function useGetPublicProjects() {
    const { isAuthenticated, isInitialized, payload } = getAuth();

    return useQuery<
        AxiosResponse<{
            count: number;
            projects: IProject[];
        }>,
        AxiosError,
        { count: number; projects: IProject[] },
        [string, string | undefined]
    >({
        queryKey: ['projects', 'public'],
        queryFn: () => {
            return axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}project`, {
                params: {
                    find: JSON.stringify({ access: 'public' }),
                    limit: 0,
                },
            });
        },
        select: (data) => {
            const filteredData = {
                ...data.data,
                projects: data.data.projects.filter((project) => {
                    return project.user_id !== payload.sub?.toString();
                }),
            };

            return filteredData;
        },
        enabled: isAuthenticated && isInitialized,
    });
}

export default useGetPublicProjects;
