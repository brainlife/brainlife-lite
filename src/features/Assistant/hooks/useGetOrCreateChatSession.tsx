import axiosInstance from '@/app/axios.config';
import { useMutation } from '@tanstack/react-query';
import { IChatSession } from '../contexts/AssistantContext.types';
import { normalizeSession } from '../normalize';

function useGetOrCreateChatSession() {
    return useMutation({
        mutationFn: async () => {
            const res = await axiosInstance.post<{ session: IChatSession }>(
                `${import.meta.env.VITE_ASSISTANT_API_URL}/sessions`,
                {}
            );
            return res?.data?.session ? normalizeSession(res.data.session) : null;
        },
    });
}

export default useGetOrCreateChatSession;
