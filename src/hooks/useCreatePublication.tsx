import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import axiosInstance from '@/axios.config';
import { IPublicationRequest } from '@models/Publication.model';

function useCreatePublication() {
    return useMutation<IPublicationRequest, AxiosError, Partial<IPublicationRequest>, [string]>({
        mutationFn: async (publication: Partial<IPublicationRequest>) => {
            const res = await axiosInstance.post(`${import.meta.env.VITE_WAREHOUSE_API_URL}pub`, publication);
            return res.data;
        },
        mutationKey: ['publications'],
        onSuccess: () => {},
    });
}

export default useCreatePublication;
