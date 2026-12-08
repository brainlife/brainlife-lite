import { useMemo } from 'react';
import useAssistant from '../hooks/useAssistant';
import { AssistantContext, IAssistantContext } from './AssistantContext.context';

export type { IAssistantContext } from './AssistantContext.context';

/** `syncUrl={false}` embeds the chat in another page (the dashboard side panel) without touching its URL. */
export function AssistantProvider({ children, syncUrl }: { children: React.ReactNode; syncUrl?: boolean }) {
    const {
        isLoading,
        sessions,
        sessionsLoading,
        currentSessionId,
        sendMessage,
        sendFeedback,
        updateMessage,
        addPanel,
        focusedPanel,
        focusPanel,
        messages,
        panels,
        removePanel,
        taskStatuses,
        dismissTaskStatus,
        cancelTask,
        startNewChat,
        loadSession,
        deleteSession,
        shareSession,
    } = useAssistant({ syncUrl });

    return (
        <AssistantContext.Provider
            value={{
                isLoading,
                sessions,
                sessionsLoading,
                currentSessionId,
                messages,
                panels,
                taskStatuses,
                dismissTaskStatus,
                cancelTask,
                focusedPanel,
                sendMessage,
                sendFeedback,
                updateMessage,
                addPanel,
                focusPanel,
                removePanel,
                startNewChat,
                loadSession,
                deleteSession,
                shareSession,
            }}
        >
            {children}
        </AssistantContext.Provider>
    );
}

const noop = () => {};
const asyncNoop = async () => {};
const readOnlyContext: IAssistantContext = {
    messages: [],
    panels: [],
    taskStatuses: [],
    dismissTaskStatus: noop,
    cancelTask: noop,
    isLoading: false,
    sessions: [],
    sessionsLoading: false,
    currentSessionId: undefined,
    focusedPanel: null,
    startNewChat: asyncNoop,
    loadSession: asyncNoop,
    deleteSession: asyncNoop,
    shareSession: async () => null,
    sendMessage: noop,
    sendFeedback: noop,
    updateMessage: noop,
    addPanel: noop,
    focusPanel: noop,
    removePanel: noop,
};

export function ReadOnlyAssistantProvider({
    children,
    overrides,
}: {
    children: React.ReactNode;
    overrides?: Partial<IAssistantContext>;
}) {
    const value = useMemo(() => ({ ...readOnlyContext, ...overrides }), [overrides]);
    return <AssistantContext.Provider value={value}>{children}</AssistantContext.Provider>;
}
