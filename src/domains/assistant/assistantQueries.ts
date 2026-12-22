import axiosInstance from '@/app/axios.config';
import { IChatSession, IChatSessionSummary } from './Assistant.model';
import { normalizeSession, normalizeSessionSummary, type TRawSession } from './normalize';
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
                // The session comes either wrapped in `session` or bare
                const res = await axiosInstance.get<{ session?: TRawSession } & TRawSession>(
                    `${import.meta.env.VITE_ASSISTANT_API_URL}/shared/${shareToken}`
                );
                return normalizeSession(res.data?.session ?? res.data);
            },
            enabled: !!shareToken,
            retry: false,
        }),
};
