import axiosInstance from '@/axios.config';
import { IProject } from '@/models/Project.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useCreateProject() {
    const queryClient = useQueryClient();
    return useMutation<AxiosResponse, AxiosError, Partial<IProject>, unknown>({
        mutationFn: (project) => axiosInstance.post(`${import.meta.env.VITE_WAREHOUSE_API_URL}project`, { ...project }),
        onSuccess: (res) => {
            const queryData = queryClient.getQueryData(['projects', 'user']) as AxiosResponse<{
                count: number;
                projects: IProject[];
            }>[]; // we expect an array of 3 elements: [owned, memberof, guestof]

            if (!queryData) return;

            const update = [...queryData];
            update[0] = {
                ...update[0],
                data: {
                    ...update[0].data,
                    projects: [...update[0].data.projects, res.data],
                },
            };

            queryClient.setQueryData(['projects', 'user'], update);
        },
    });
}

export default useCreateProject;
