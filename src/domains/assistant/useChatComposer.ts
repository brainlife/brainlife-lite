import { useEffect, useState } from 'react';
import { useAssistantContext } from './AssistantContext';
import { EMessageType, IForm, IFormResponse, SkaiLocationState } from './Assistant.model';

const consumedSkaiPromptIds = new Set<string>();

/** The router's current location and navigate, passed in by the page so this hook stays free of the router. */
export interface ChatComposerNavigation {
    location: { pathname: string; state: unknown };
    navigate: (path: string, options: { replace: boolean; state: null }) => void | Promise<void>;
}

// What the chat input may send, and when: the draft, the agent's open form, and a prompt handed over by navigation
function useChatComposer({ location, navigate }: ChatComposerNavigation) {
    const { messages, sendMessage, updateMessage } = useAssistantContext();
    const [userMessage, setUserMessage] = useState('');

    useEffect(() => {
        const state = location.state as SkaiLocationState | null;
        const prompt = state?.prompt?.trim();
        if (!prompt || !state?.id || consumedSkaiPromptIds.has(state.id)) return;
        consumedSkaiPromptIds.add(state.id);
        sendMessage(EMessageType.TEXT, prompt);
        void navigate(location.pathname, { replace: true, state: null });
    }, [location.pathname, location.state, navigate, sendMessage]);

    // A trailing unanswered agent FORM suspends the turn: render it above the
    // input and block the text channel until it is submitted (§5.5).
    const lastMessage = messages[messages.length - 1];
    const activeForm =
        lastMessage && lastMessage.type === EMessageType.FORM && !(lastMessage.content as IForm)?.response
            ? lastMessage
            : null;

    // a just-answered form is also a "waiting on the agent" state
    const loadingNextMessage =
        messages.length > 0 &&
        (lastMessage.author !== 'AGENT' ||
            (lastMessage.type === EMessageType.FORM && !!(lastMessage.content as IForm)?.response));

    const handleSubmit = (e: React.FormEvent<HTMLFormElement> | React.KeyboardEvent<HTMLDivElement>) => {
        e.preventDefault();
        if (activeForm) return;
        if (userMessage.trim() === '') return;
        sendMessage(EMessageType.TEXT, userMessage);
        setUserMessage('');
    };

    const handleFormSubmit = (responses: IFormResponse[]) => {
        if (!activeForm) return;
        const form = activeForm.content as IForm;
        const reference = form.id ?? activeForm.id;
        if (form.clientTool) {
            const token = responses.find((r) => r.id === 'token')?.value;
            sendMessage(EMessageType.TOOL_CALL, {
                tool: form.clientTool.tool,
                arguments: { token: String(token ?? '') },
                tool_call_id: form.clientTool.tool_call_id,
            });
        } else {
            sendMessage(EMessageType.FORM_RESPONSE, { reference, responses });
        }
        // fold the response in locally (as the server does on GET /sessions/{id})
        // so the prompt closes and the answered summary shows in the chat
        updateMessage(activeForm.id, { content: { ...form, response: { content: { reference, responses } } } });
    };

    return { userMessage, setUserMessage, activeForm, loadingNextMessage, handleSubmit, handleFormSubmit };
}

export default useChatComposer;
