import axiosInstance from '@/axios.config';
import { IInstance } from '@/models/Instance.model';
import { useMutation } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useCreateInstance() {
    return useMutation<AxiosResponse<IInstance>, AxiosError, { description: string; groupId: number }, undefined>({
        mutationFn: ({ description, groupId }) => {
            return axiosInstance.post<IInstance>(`${import.meta.env.VITE_AMARETTI_API_URL}instance`, {
                desc: description,
                config: {
                    brainlife: true,
                },
                group_id: groupId,
            });
        },
    });
}

export default useCreateInstance;
