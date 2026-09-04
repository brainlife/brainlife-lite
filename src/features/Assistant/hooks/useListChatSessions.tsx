import axiosInstance from '@/axios.config';
import { useQuery } from '@tanstack/react-query';
import { IChatSessionSummary } from '../contexts/AssistantContext.types';
import { normalizeSessionSummary } from '../normalize';

export const SESSIONS_QUERY_KEY = ['chatSessions'];

function useListChatSessions() {
    return useQuery({
        queryKey: SESSIONS_QUERY_KEY,
        queryFn: async () => {
            const res = await axiosInstance.get<{ sessions: IChatSessionSummary[] }>(
                `${import.meta.env.VITE_ASSISTANT_API_URL}/sessions`
            );
            return (res.data.sessions ?? []).map(normalizeSessionSummary);
        },
    });
}

export default useListChatSessions;
