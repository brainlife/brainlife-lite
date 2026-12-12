import axiosInstance from '@/app/axios.config';
import { IChatSession, IChatSessionSummary } from '@/features/Assistant/contexts/AssistantContext.types';
import { normalizeSession, normalizeSessionSummary } from '@/features/Assistant/normalize';
import { queryOptions } from '@tanstack/react-query';

export const assistantQueries = {
    all: () => ['assistant'] as const,
    sessions: () =>
        queryOptions({
            queryKey: [...assistantQueries.all(), 'sessions'],
            queryFn: async () => {
                const res = await axiosInstance.get<{ sessions: IChatSessionSummary[] }>(
                    `${import.meta.env.VITE_ASSISTANT_API_URL}/sessions`
                );
                return (res.data.sessions ?? []).map(normalizeSessionSummary);
            },
        }),
    session: (sessionId: string | undefined) =>
        queryOptions({
            queryKey: [...assistantQueries.all(), 'session', sessionId],
            queryFn: async () => {
                const res = await axiosInstance.get<{ session: IChatSession }>(
                    `${import.meta.env.VITE_ASSISTANT_API_URL}/sessions/${sessionId}`
                );
                return res?.data?.session ? normalizeSession(res.data.session) : null;
            },
            enabled: !!sessionId,
        }),
    shared: (shareToken: string | undefined) =>
        queryOptions({
            queryKey: [...assistantQueries.all(), 'shared', shareToken],
            queryFn: async () => {
                const res = await axiosInstance.get(`${import.meta.env.VITE_ASSISTANT_API_URL}/shared/${shareToken}`);
                return normalizeSession(res.data?.session ?? res.data);
            },
            enabled: !!shareToken,
            retry: false,
        }),
};
