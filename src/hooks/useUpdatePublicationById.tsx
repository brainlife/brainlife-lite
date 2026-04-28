import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IPublication } from '@models/Publication.model';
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
            // useGetPublicationById caches a single publication object, not
            // the { count, pubs } envelope, so keep cache shape consistent.
            queryClient.setQueryData(['publication', res._id], res);
            // Also refresh publication queries keyed by slug/doi/route param.
            queryClient.invalidateQueries({ queryKey: ['publication'] });
        },
    });
}

export default useUpdatePublicationById;
