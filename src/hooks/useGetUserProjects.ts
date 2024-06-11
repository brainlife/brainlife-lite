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
        }>[],
        AxiosError,
        {
            owns: { count: number; projects: IProject[] };
            memberOf: { count: number; projects: IProject[] };
            guestOf: { count: number; projects: IProject[] };
        },
        [string, string | undefined]
    >({
        queryKey: ['projects', 'user'],
        queryFn: () => {
            return Promise.all([
                axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}project`, {
                    params: {
                        find: JSON.stringify({ user_id: payload?.sub?.toString(), removed: false }),
                        limit: 0,
                    },
                }),
                axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}project`, {
                    params: {
                        find: JSON.stringify({
                            members: [payload?.sub?.toString()],
                            removed: false,
                        }),
                        limit: 0,
                    },
                }),
                axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}project`, {
                    params: {
                        find: JSON.stringify({
                            guests: [payload?.sub?.toString()],
                            removed: false,
                        }),
                        limit: 0,
                    },
                }),
            ]);
        },
        select: (data) => {
            console.log({ data });
            return {
                owns: data[0].data,
                memberOf: data[1].data,
                guestOf: data[2].data,
            };
        },
        enabled: isAuthenticated && isInitialized,
    });
}

export default useGetUserProjects;
