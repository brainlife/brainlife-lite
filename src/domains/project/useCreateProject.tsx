import axiosInstance from '@/app/axios.config';
import { IProject } from './Project.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { projectQueries } from './projectQueries';

function useCreateProject({ userId, refreshJwt }: { userId: string | undefined; refreshJwt: () => Promise<unknown> }) {
    const queryClient = useQueryClient();
    return useMutation<IProject, AxiosError, Partial<IProject>, unknown>({
        mutationFn: async (project) => {
            const res = await axiosInstance.post<IProject>(`${import.meta.env.VITE_WAREHOUSE_API_URL}project`, {
                ...project,
            });
            return res.data;
        },
        onSuccess: async (res) => {
            const queryKey = projectQueries.list.userProjects(userId).queryKey;
            const queryData = queryClient.getQueryData(queryKey);
            if (queryData) {
                queryClient.setQueryData(queryKey, [...queryData, res]);
            }
            await queryClient.invalidateQueries({
                queryKey: [...projectQueries.list.paginated(), userId ?? ''],
            });

            await refreshJwt();
        },
    });
}

export default useCreateProject;
