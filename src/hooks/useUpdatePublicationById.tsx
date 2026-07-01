import { publicationQueries } from '@/hooks/publicationQueries';
import { IPublication } from '@models/Publication.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import axiosInstance from '@/axios.config';

function useUpdatePublicationById() {
    const queryClient = useQueryClient();
    return useMutation<IPublication, AxiosError, Partial<IPublication>, [string]>({
        mutationFn: async (publication: Partial<IPublication>) => {
            const res = await axiosInstance.put(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}pub/${publication._id}`,
                publication
            );
            return res.data;
        },
        mutationKey: ['publication'],
        onSuccess: (res) => {
            queryClient.setQueryData(publicationQueries.detail(res._id).queryKey, res);
        },
    });
}

export default useUpdatePublicationById;
