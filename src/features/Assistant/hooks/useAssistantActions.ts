import { IAssistantContext } from '@/domains/assistantChat/AssistantContext';
import { useSnackbar } from 'notistack';

type AssistantActionsInput = Pick<
    IAssistantContext,
    'startNewChat' | 'deleteSession' | 'shareSession' | 'currentSessionId'
> & { messageCount: number };

function useAssistantActions({
    startNewChat,
    deleteSession,
    shareSession,
    currentSessionId,
    messageCount,
}: AssistantActionsInput) {
    const { enqueueSnackbar } = useSnackbar();

    const handleShare = async () => {
        if (!currentSessionId || messageCount === 0) {
            enqueueSnackbar('Start a conversation to share it', { variant: 'info' });
            return;
        }
        try {
            const token = await shareSession();
            if (!token) throw new Error('No share token in response');
            const url = `${window.location.origin}/skai/shared/${token}`;
            if (window.isSecureContext) {
                await navigator.clipboard.writeText(url);
                enqueueSnackbar('Share link copied to clipboard', { variant: 'success' });
            } else {
                enqueueSnackbar(`Share link: ${url}`, { variant: 'info' });
            }
        } catch (error) {
            console.error(error);
            enqueueSnackbar('Could not create share link', { variant: 'error' });
        }
    };

    const handleNewChat = async () => {
        try {
            await startNewChat();
        } catch (error) {
            console.error(error);
            enqueueSnackbar('There was an error', { variant: 'error' });
        }
    };

    const handleSessionDelete = (id: string) => {
        deleteSession(id).catch((error: unknown) => {
            console.error(error);
            enqueueSnackbar('Could not delete conversation', { variant: 'error' });
        });
    };

    return { handleShare, handleNewChat, handleSessionDelete };
}

export default useAssistantActions;
