import { createContext, useContext } from 'react';
import useAssistant from '../hooks/useAssistant';
import { EMessageType, IMessage } from './AssistantContext.types';

export interface IAssistantContext {
    messages: IMessage[];
    isLoading: boolean;
    startNewChat: () => Promise<void>;
    sendMessage: (type: EMessageType, content: any) => void;
}

const AssistantContext = createContext<IAssistantContext | undefined>(undefined);

export function AssistantProvider({ children }: { children: React.ReactNode }) {
    const { isConnected, isLoading, sendMessage, messages, startNewChat } = useAssistant();

    return (
        <AssistantContext.Provider value={{ isLoading, messages, sendMessage, startNewChat }}>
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
