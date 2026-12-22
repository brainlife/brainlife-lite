import axiosInstance from '@/app/axios.config';
import { useMutation } from '@tanstack/react-query';

function useSendChatFeedback() {
    return useMutation({
        mutationFn: async ({
            sessionId,
            messageId,
            feedback,
        }: {
            sessionId: string;
            messageId: string;
            feedback: 'up' | 'down';
        }) => {
            const res = await axiosInstance.post<unknown>(
                `${import.meta.env.VITE_ASSISTANT_API_URL}/sessions/${sessionId}/messages/${messageId}/feedback`,
                { feedback }
            );
            return res.data;
        },
    });
}

export default useSendChatFeedback;
