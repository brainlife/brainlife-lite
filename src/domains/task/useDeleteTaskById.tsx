import axiosInstance from '@/app/axios.config';
import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useDeleteTaskById() {
    return useMutation<{ status: string }, AxiosError, { taskId: string | undefined }, [string]>({
        mutationFn: async ({ taskId }) => {
            if (!taskId) throw new Error('No task id');
            const res = await axiosInstance.delete<{ status: string }>(
                `${import.meta.env.VITE_AMARETTI_API_URL}task/${taskId}`
            );
            return res.data;
        },
    });
}

export default useDeleteTaskById;
