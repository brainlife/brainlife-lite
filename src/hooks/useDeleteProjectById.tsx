import axiosInstance from '@/axios.config';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { projectQueries } from './projectQueries';
import { useAuth } from '@/contexts/AuthContext';
import axios from 'axios';

function useDeleteProjectById() {
    const queryClient = useQueryClient();
    const { auth } = useAuth();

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
            const userSub = auth.payload.sub?.toString();
            const cached = queryClient.getQueryData(projectQueries.list.userProjects(userSub).queryKey);
            if (cached) {
                const projectsUpdate = [...cached].filter((x) => x._id !== projectId);
                queryClient.setQueryData(projectQueries.list.userProjects(userSub).queryKey, projectsUpdate);
            }
            queryClient.invalidateQueries({
                queryKey: [...projectQueries.list.root(), 'myprojects-paginated', userSub ?? ''],
            });
        },
        onError: (error) => {
            console.error(error);
        },
    });
}

export default useDeleteProjectById;
