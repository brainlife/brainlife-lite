import axiosInstance from '@/app/axios.config';
import { useMutation } from '@tanstack/react-query';

function useShareChatSession() {
    return useMutation({
        mutationFn: async (sessionId: string) => {
            const res = await axiosInstance.post<{ share_token?: string; token?: string }>(
                `${import.meta.env.VITE_ASSISTANT_API_URL}/sessions/${sessionId}/share`
            );
            return res.data?.share_token ?? res.data?.token ?? null;
        },
    });
}

export default useShareChatSession;
