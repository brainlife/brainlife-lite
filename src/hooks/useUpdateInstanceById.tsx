import axiosInstance from '@/axios.config';
import { IInstance } from '@/models/Instance.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useUpdateInstanceById() {
    const queryClient = useQueryClient();
    return useMutation<AxiosResponse<IInstance>, AxiosError, IInstance, [string]>({
        mutationFn: (instance) => {
            return axiosInstance.put(`${import.meta.env.VITE_AMARETTI_API_URL}instance/${instance._id}`, instance);
        },
        mutationKey: ['instance'],
        onSuccess: (res) => {
            queryClient.setQueryData(['instance', res.data._id], res.data);
        },
    });
}

export default useUpdateInstanceById;
