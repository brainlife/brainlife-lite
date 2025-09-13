import axiosInstance from '@/axios.config';
import { IProduct } from '@/models/Product.model';
import { useQuery } from '@tanstack/react-query';

function useGetProductByTaskId(taskId: string | undefined) {
    return useQuery({
        queryKey: ['product', taskId],
        queryFn: async () => {
            const res = await axiosInstance.get<IProduct[]>(`${import.meta.env.VITE_AMARETTI_API_URL}task/product/`, {
                params: {
                    ids: [taskId],
                },
            });

            return res.data[0] ?? null;
        },
        enabled: !!taskId,
    });
}

export default useGetProductByTaskId;
