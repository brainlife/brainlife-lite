import { useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '@/app/axios.config';
import { IProject } from './Project.model';
import { AxiosError } from 'axios';
import { projectQueries } from './projectQueries';

function useUpdateProjectById() {
    const queryClient = useQueryClient();
    return useMutation<IProject, AxiosError, Partial<IProject>, [string]>({
        mutationFn: async (project) => {
            const res = await axiosInstance.put<IProject>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}project/${project._id}`,
                project
            );
            return res.data;
        },
        onSuccess: (res) => {
            const cached = queryClient.getQueryData(projectQueries.detail(res._id).queryKey);
            if (!cached) return;

            queryClient.setQueryData(projectQueries.detail(res._id).queryKey, {
                ...cached,
                ...res,
                stats: cached.stats,
            });
        },
    });
}

export default useUpdateProjectById;
