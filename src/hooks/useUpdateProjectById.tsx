import { useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '@/axios.config';
import { IProject } from '@models/Project.model';
import { AxiosError, AxiosResponse } from 'axios';

function useUpdateProjectById() {
    const queryClient = useQueryClient();
    return useMutation<AxiosResponse<IProject>, AxiosError, Partial<IProject>, [string]>({
        mutationFn: (project) => {
            return axiosInstance.put(`${import.meta.env.VITE_WAREHOUSE_API_URL}project/${project._id}`, project);
        },
        mutationKey: ['project'],
        onSuccess: (res) => {
            queryClient.setQueryData(['project', res.data._id], res.data);
        },
    });
}

export default useUpdateProjectById;
