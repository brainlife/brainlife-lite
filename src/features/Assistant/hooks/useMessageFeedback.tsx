import axiosInstance from '@/axios.config';
import { useMutation } from '@tanstack/react-query';

function useMessageFeedback() {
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
            await axiosInstance.post(
                `${import.meta.env.VITE_ASSISTANT_API_URL}/sessions/${sessionId}/messages/${messageId}/feedback`,
                { feedback }
            );
        },
    });
}

export default useMessageFeedback;
