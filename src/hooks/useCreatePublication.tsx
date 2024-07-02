import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '../axios.config';
import { IPublicationRequest } from '../models/Publication.model';

function useCreatePublication() {
    const queryClient = useQueryClient();
    return useMutation<AxiosResponse<IPublicationRequest>, AxiosError, Partial<IPublicationRequest>, [string]>({
        mutationFn: (publication: Partial<IPublicationRequest>) => {
            return axiosInstance.post(`${import.meta.env.VITE_WAREHOUSE_API_URL}pub`, publication);
        },
        mutationKey: ['publications'],
        onSuccess: (res) => {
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

export default useCreatePublication;
