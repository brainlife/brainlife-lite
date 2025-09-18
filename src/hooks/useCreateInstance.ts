import axiosInstance from '@/axios.config';
import { IInstance } from '@/models/Instance.model';
import { useMutation } from '@tanstack/react-query';
import axios, { AxiosError } from 'axios';

function useCreateInstance() {
    return useMutation<IInstance, AxiosError, { description?: string; groupId?: number; name?: string }, undefined>({
        mutationFn: async ({ description, groupId, name }) => {
            if (groupId === null || groupId === undefined) throw new Error('groupId is required');

            const res = await axiosInstance.post<IInstance>(`${import.meta.env.VITE_AMARETTI_API_URL}instance`, {
                desc: description ?? '',
                name: name ?? '',
                config: {
                    brainlife: true,
                },
                group_id: groupId,
            });

            if (axios.isAxiosError(res)) {
                throw new Error(res.response?.data.message || res.message || 'Failed to create instance');
            }

            return res.data;
        },
    });
}

export default useCreateInstance;
