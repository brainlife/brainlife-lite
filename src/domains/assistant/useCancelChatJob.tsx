import axiosInstance from '@/app/axios.config';
import { useMutation } from '@tanstack/react-query';

function useCancelChatJob() {
    return useMutation({
        mutationFn: async ({ sessionId, jobId }: { sessionId: string; jobId: string }) => {
            const res = await axiosInstance.delete<unknown>(
                `${import.meta.env.VITE_ASSISTANT_API_URL}/sessions/${sessionId}/jobs/${jobId}`
            );
            return res.data;
        },
    });
}

export default useCancelChatJob;
