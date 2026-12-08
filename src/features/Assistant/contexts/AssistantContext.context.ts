import { createContext } from 'react';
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
    sendMessage: (type: EMessageType, content: unknown) => void;
    sendFeedback: (messageId: string, feedback: 'up' | 'down') => void;
    updateMessage: (id: string, patch: Partial<IMessage>) => void;
    addPanel: (panel: IPanel) => void;
    focusPanel: (id: string) => void;
    removePanel: (id: string) => void;
}

export const AssistantContext = createContext<IAssistantContext | undefined>(undefined);
