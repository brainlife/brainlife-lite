import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { IPublication } from '../models/Publication.model';
import axiosInstance from '../axios.config';

function useUpdatePublicationById() {
    const queryClient = useQueryClient();
    return useMutation<AxiosResponse<IPublication>, AxiosError, Partial<IPublication>, [string]>({
        mutationFn: (publication: Partial<IPublication>) => {
            return axiosInstance.put(`${import.meta.env.VITE_WAREHOUSE_API_URL}pub/${publication._id}`, publication);
        },
        mutationKey: ['publication'],
        onSuccess: (res) => {
            console.log({ res });
            console.log(queryClient.getQueryData(['publication', res.data._id]));
            const newQueryData = {
                ...res,
                data: {
                    count: 1,
                    pubs: [res.data],
                },
            };
            queryClient.setQueryData(['publication', res.data._id], newQueryData);
        },
    });
}

export default useUpdatePublicationById;
