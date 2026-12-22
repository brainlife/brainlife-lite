import axiosInstance from '@/app/axios.config';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { projectQueries } from './projectQueries';
import { isAxiosError } from 'axios';

function useDeleteProjectById(userId: string | undefined) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (projectId: string) => {
            const res = await axiosInstance.delete<unknown>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}project/${projectId}`
            );
            if (isAxiosError<{ message?: string }>(res)) {
                throw new Error(res.response?.data?.message);
            } else {
                return res.data;
            }
        },
        onSuccess: (_, projectId) => {
            const cached = queryClient.getQueryData(projectQueries.list.userProjects(userId).queryKey);
            if (cached) {
                const projectsUpdate = [...cached].filter((x) => x._id !== projectId);
                queryClient.setQueryData(projectQueries.list.userProjects(userId).queryKey, projectsUpdate);
            }
            queryClient.invalidateQueries({
                queryKey: [...projectQueries.list.root(), 'myprojects-paginated', userId ?? ''],
            });
        },
        onError: (error) => {
            console.error(error);
        },
    });
}

export default useDeleteProjectById;
