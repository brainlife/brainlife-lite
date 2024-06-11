import { useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../axios.config';
import { IProject } from '../models/Project.model';
import { AxiosError, AxiosResponse } from 'axios';

function useUpdateProjectById() {
    const queryClient = useQueryClient();
    return useMutation<AxiosResponse<IProject>, AxiosError, Partial<IProject>, [string]>({
        mutationFn: (project: Partial<IProject>) => {
            return axiosInstance.put(`${import.meta.env.VITE_WAREHOUSE_API_URL}project/${project._id}`, project);
        },
        mutationKey: ['project'],
        onSuccess: (res) => {
            console.log(queryClient.getQueryData(['project', res.data._id]));
            const newQueryData = {
                ...res,
                data: {
                    count: 1,
                    projects: [res.data],
                },
            };
            queryClient.setQueryData(['project', res.data._id], newQueryData);
        },
    });
}

export default useUpdateProjectById;
