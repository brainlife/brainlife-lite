import axiosInstance from '@/axios.config';
import { useAuth } from '@/contexts/AuthContext';
import { IProject } from '@/models/Project.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { projectQueries } from './projectQueries';
import useRefreshToken from './useRefreshToken';

function useCreateProject() {
    const queryClient = useQueryClient();
    const { mutateAsync } = useRefreshToken();
    const { auth } = useAuth();
    return useMutation<IProject, AxiosError, Partial<IProject>, unknown>({
        mutationFn: async (project) => {
            const res = await axiosInstance.post(`${import.meta.env.VITE_WAREHOUSE_API_URL}project`, { ...project });
            return res.data;
        },
        onSuccess: async (res) => {
            const queryKey = projectQueries.list.userProjects(auth.payload.sub?.toString()).queryKey;
            const queryData = queryClient.getQueryData(queryKey);
            if (queryData) {
                queryClient.setQueryData(queryKey, [...queryData, res]);
            }
            await queryClient.invalidateQueries({
                queryKey: [...projectQueries.list.paginated(), auth.payload.sub?.toString() ?? ''],
            });

            await mutateAsync();
        },
    });
}

export default useCreateProject;
