import axiosInstance from '@/axios.config';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { projectQueries } from './projectQueries';
import { getAuth } from '@/Auth';
import axios from 'axios';

function useDeleteProjectById() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (projectId: string) => {
            const res = await axiosInstance.delete(`${import.meta.env.VITE_WAREHOUSE_API_URL}project/${projectId}`);
            if (axios.isAxiosError(res)) {
                throw new Error(res.response?.data?.message);
            } else {
                return res.data;
            }
        },
        onSuccess: (_, projectId) => {
            const { payload } = getAuth();

            const cached = queryClient.getQueryData(projectQueries.list.userProjects(payload.sub?.toString()).queryKey);
            if (!cached) return;
            const projectsUpdate = [...cached].filter((x) => x._id !== projectId);
            queryClient.setQueryData(
                projectQueries.list.userProjects(payload.sub?.toString()).queryKey,
                projectsUpdate
            );
        },
        onError: (error) => {
            console.error(error);
        },
    });
}

export default useDeleteProjectById;
