import axiosInstance from '@/axios.config';
import { useMutation } from '@tanstack/react-query';
import { IChatSession } from '../contexts/AssistantContext.types';

function useGetOrCreateChatSession() {
    return useMutation({
        mutationFn: async () => {
            const res = await axiosInstance.post<{ session: IChatSession }>(
                `${import.meta.env.VITE_ASSISTANT_API_URL}sessions`,
                JSON.stringify({ name: 'hub' })
            );
            return res.data.session;
        },
    });
}

export default useGetOrCreateChatSession;
