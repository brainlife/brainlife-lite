import axiosInstance from '@/axios.config';
import { useMutation } from '@tanstack/react-query';
import { IChatSession } from '../contexts/AssistantContext.types';
import { normalizeSession } from '../normalize';

function useGetChatSession() {
    return useMutation({
        mutationFn: async (sessionId: string) => {
            const res = await axiosInstance.get<{ session: IChatSession }>(
                `${import.meta.env.VITE_ASSISTANT_API_URL}/sessions/${sessionId}`
            );
            return res?.data?.session ? normalizeSession(res.data.session) : null;
        },
    });
}

export default useGetChatSession;
