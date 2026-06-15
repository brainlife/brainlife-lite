import { createContext, useContext } from 'react';
import useAssistant from '../hooks/useAssistant';
import { EMessageType, IMessage, IPanel } from './AssistantContext.types';

export interface IAssistantContext {
    messages: IMessage[];
    panels: IPanel[];
    isLoading: boolean;
    focusedPanel: { id: string; nonce: number } | null;
    startNewChat: () => Promise<void>;
    sendMessage: (type: EMessageType, content: any) => void;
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
        sendMessage,
        injectMessage,
        updateMessage,
        addPanel,
        focusedPanel,
        focusPanel,
        messages,
        panels,
        removePanel,
        startNewChat,
    } = useAssistant();

    return (
        <AssistantContext.Provider
            value={{
                isLoading,
                messages,
                panels,
                focusedPanel,
                sendMessage,
                injectMessage,
                updateMessage,
                addPanel,
                focusPanel,
                removePanel,
                startNewChat,
            }}
        >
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
