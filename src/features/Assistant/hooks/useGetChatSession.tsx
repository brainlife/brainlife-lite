import { assistantQueries } from '@/features/Assistant/hooks/assistantQueries';
import { useMutation, useQueryClient } from '@tanstack/react-query';

// Imperative counterpart of assistantQueries.session, for loading a session into the chat on demand
function useGetChatSession() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (sessionId: string) => queryClient.fetchQuery(assistantQueries.session(sessionId)),
    });
}

export default useGetChatSession;
