import axiosInstance from '@/app/axios.config';
import { useMutation } from '@tanstack/react-query';

function useDeleteChat() {
    return useMutation({
        mutationFn: async (sessionId: string) => {
            const res = await axiosInstance.delete<unknown>(
                `${import.meta.env.VITE_ASSISTANT_API_URL}/sessions/${sessionId}`
            );
            return res.data;
        },
    });
}

export default useDeleteChat;
