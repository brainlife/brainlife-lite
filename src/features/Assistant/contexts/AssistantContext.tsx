import { createContext, useContext } from 'react';
import useAssistant from '../hooks/useAssistant';
import { EMessageType, IMessage, IPanel } from './AssistantContext.types';

export interface IAssistantContext {
    messages: IMessage[];
    panels: IPanel[];
    isLoading: boolean;
    startNewChat: () => Promise<void>;
    sendMessage: (type: EMessageType, content: any) => void;
    removePanel: (id: string) => void;
}

const AssistantContext = createContext<IAssistantContext | undefined>(undefined);

export function AssistantProvider({ children }: { children: React.ReactNode }) {
    const { isConnected, isLoading, sendMessage, messages, panels, removePanel, startNewChat } = useAssistant();

    return (
        <AssistantContext.Provider value={{ isLoading, messages, panels, sendMessage, removePanel, startNewChat }}>
            {children}
        </AssistantContext.Provider>
    );
}
export function useAssistantContext(): IAssistantContext {
    const context = useContext(AssistantContext);
    if (!context) {
        throw new Error('useAssistant must be used within an AssistantProvider');
    }
    return context;
}
