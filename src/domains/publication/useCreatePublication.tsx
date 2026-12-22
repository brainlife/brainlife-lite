import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import axiosInstance from '@/app/axios.config';
import { IPublicationRequest } from './Publication.model';

function useCreatePublication() {
    return useMutation<IPublicationRequest, AxiosError, Partial<IPublicationRequest>, [string]>({
        mutationFn: async (publication: Partial<IPublicationRequest>) => {
            const res = await axiosInstance.post<IPublicationRequest>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}pub`,
                publication
            );
            return res.data;
        },
        mutationKey: ['publications'],
        onSuccess: () => {},
    });
}

export default useCreatePublication;
