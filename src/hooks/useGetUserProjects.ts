import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { getAuth } from '@/Auth';
import axiosInstance from '@/axios.config';
import { IProject } from '@models/Project.model';

function useGetUserProjects() {
    const { isAuthenticated, isInitialized, payload } = getAuth();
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
                        find: JSON.stringify({
                            admins: payload?.sub?.toString(),
                            removed: false,
                        }),
                        limit: 0,
                    },
                }),
                axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}project`, {
                    params: {
                        find: JSON.stringify({
                            members: payload?.sub?.toString(),
                            removed: false,
                        }),
                        limit: 0,
                    },
                }),
                axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}project`, {
                    params: {
                        find: JSON.stringify({
                            guests: payload?.sub?.toString(),
                            removed: false,
                        }),
                        limit: 0,
                    },
                }),
            ]);
        },
        select: (data) => {
            // remove duplication
            const ownedProjects = data[0].data.projects.sort((a, b) => {
                const aDate = new Date(a.create_date);
                const bDate = new Date(b.create_date);
                return bDate.getTime() - aDate.getTime();
            });
            data[1].data.projects = data[1].data.projects.filter(
                (x) => !ownedProjects.some((ownedProject) => ownedProject._id === x._id)
            );
            const memberProjects = data[1].data.projects;
            data[2].data.projects = data[2].data.projects.filter(
                (x) =>
                    !ownedProjects.some((ownedProject) => ownedProject._id === x._id) &&
                    !memberProjects.some((memberProject) => memberProject._id === x._id)
            );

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
