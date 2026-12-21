import { createContext, useContext, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useAssistant, { type AssistantAuth } from '@/domains/assistant/useAssistant';
import { EMessageType, IChatSessionSummary, IMessage, IPanel, ITaskStatus } from '@/domains/assistant/Assistant.model';

export interface IAssistantContext {
    messages: IMessage[];
    panels: IPanel[];
    taskStatuses: ITaskStatus[];
    dismissTaskStatus: (jobId: string) => void;
    cancelTask: (jobId: string) => void;
    isLoading: boolean;
    sessions: IChatSessionSummary[];
    sessionsLoading: boolean;
    currentSessionId: string | undefined;
    focusedPanel: { id: string; nonce: number } | null;
    startNewChat: () => Promise<void>;
    loadSession: (id: string) => Promise<void>;
    deleteSession: (id: string) => Promise<void>;
    shareSession: () => Promise<string | null>;
    sendMessage: (type: EMessageType, content: unknown) => void;
    sendFeedback: (messageId: string, feedback: 'up' | 'down') => void;
    updateMessage: (id: string, patch: Partial<IMessage>) => void;
    addPanel: (panel: IPanel) => void;
    focusPanel: (id: string) => void;
    removePanel: (id: string) => void;
}

const AssistantContext = createContext<IAssistantContext | undefined>(undefined);

/** `syncUrl={false}` embeds the chat in another page (the dashboard side panel) without touching its URL. */
export function AssistantProvider({
    auth,
    children,
    syncUrl = true,
}: {
    auth: AssistantAuth;
    children: React.ReactNode;
    syncUrl?: boolean;
}) {
    const { sessionId: urlSessionId } = useParams();
    const navigate = useNavigate();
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
    } = useAssistant({ auth, url: syncUrl ? { sessionId: urlSessionId, navigate } : undefined });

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

export function useAssistantContext(): IAssistantContext {
    const context = useContext(AssistantContext);
    if (!context) {
        throw new Error('useAssistant must be used within an AssistantProvider');
    }
    return context;
}
