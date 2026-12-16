import { publicationQueries } from './publicationQueries';
import { IPublication, IPublicationDetail } from './Publication.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import axiosInstance from '@/app/axios.config';

function useUpdatePublicationById() {
    const queryClient = useQueryClient();
    return useMutation<IPublication, AxiosError, Partial<IPublication> | Partial<IPublicationDetail>>({
        mutationFn: async (publication: Partial<IPublication> | Partial<IPublicationDetail>) => {
            const res = await axiosInstance.put<IPublication>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}pub/${publication._id}`,
                publication
            );
            return res.data;
        },
        mutationKey: ['publication'],
        onSuccess: (res) => {
            if (!res._id) return;
            queryClient.invalidateQueries({ queryKey: publicationQueries.detail(res._id).queryKey });
        },
    });
}

export default useUpdatePublicationById;
