import { createContext, useContext, useMemo } from 'react';
import useAssistant from '../hooks/useAssistant';
import { EMessageType, IChatSessionSummary, IMessage, IPanel, ITaskStatus } from './AssistantContext.types';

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
    sendMessage: (type: EMessageType, content: any) => void;
    sendFeedback: (messageId: string, feedback: 'up' | 'down') => void;
    injectMessage: (message: IMessage) => void;
    updateMessage: (id: string, patch: Partial<IMessage>) => void;
    addPanel: (panel: IPanel) => void;
    focusPanel: (id: string) => void;
    removePanel: (id: string) => void;
}

const AssistantContext = createContext<IAssistantContext | undefined>(undefined);

export function AssistantProvider({ children }: { children: React.ReactNode }) {
    const {
        isLoading,
        sessions,
        sessionsLoading,
        currentSessionId,
        sendMessage,
        sendFeedback,
        injectMessage,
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
    } = useAssistant();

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
                injectMessage,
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
    injectMessage: noop,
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
