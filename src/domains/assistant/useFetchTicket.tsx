import axiosInstance from '@/app/axios.config';
import { useMutation } from '@tanstack/react-query';

function useFetchTicket() {
    return useMutation({
        mutationFn: async () => {
            const res = await axiosInstance.get<{ ticket: string }>(`${import.meta.env.VITE_ASSISTANT_API_URL}/ticket`);
            return res.data.ticket;
        },
    });
}

export default useFetchTicket;
