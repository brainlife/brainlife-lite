import { getAuth } from '@/Auth';
import axiosInstance from '@/axios.config';
import { IProject } from '@/models/Project.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { projectQueries } from './projectQueries';

function useCreateProject() {
    const queryClient = useQueryClient();
    const { payload } = getAuth();
    return useMutation<IProject, AxiosError, Partial<IProject>, unknown>({
        mutationFn: async (project) => {
            const res = await axiosInstance.post(`${import.meta.env.VITE_WAREHOUSE_API_URL}project`, { ...project });
            return res.data;
        },
        onSuccess: (res) => {
            const queryKey = projectQueries.list.userProjects(payload.sub?.toString()).queryKey;
            const queryData = queryClient.getQueryData(queryKey);
            if (!queryData) return;

            queryClient.setQueryData(queryKey, [...queryData, res]);
        },
    });
}

export default useCreateProject;
