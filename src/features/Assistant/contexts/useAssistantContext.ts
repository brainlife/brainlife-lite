import { useContext } from 'react';
import { AssistantContext, IAssistantContext } from './AssistantContext.context';

export function useAssistantContext(): IAssistantContext {
    const context = useContext(AssistantContext);
    if (!context) {
        throw new Error('useAssistant must be used within an AssistantProvider');
    }
    return context;
}
