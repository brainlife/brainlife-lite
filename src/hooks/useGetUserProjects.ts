import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '../axios.config';
import useAuth from './useAuth';
import { IProject } from '../models/Project.model';

function useGetUserProjects() {
    const { isAuthenticated, isInitialized, payload } = useAuth();

    return useQuery<
        AxiosResponse<{
            count: number;
            projects: IProject[];
        }>,
        AxiosError,
        { count: number; projects: IProject[] },
        [string, string | undefined]
    >({
        queryKey: ['projects', 'user'],
        queryFn: () => {
            return axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}project`, {
                params: {
                    find: JSON.stringify({ user_id: payload?.sub?.toString(), removed: false }),
                    limit: 0,
                },
            });
        },
        select: (data) => data.data,
        enabled: isAuthenticated && isInitialized,
    });
}

export default useGetUserProjects;
