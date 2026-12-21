import { renderHook } from '@testing-library/react';
import { ReactNode } from 'react';
import { EMessageType } from '@/domains/assistant/Assistant.model';
import { ReadOnlyAssistantProvider } from './AssistantContext';
import useChatComposer from './useChatComposer';

const sendMessage = vi.fn();
const navigate = vi.fn();

function wrapper({ children }: { children: ReactNode }) {
    return <ReadOnlyAssistantProvider overrides={{ sendMessage }}>{children}</ReadOnlyAssistantProvider>;
}

beforeEach(() => vi.clearAllMocks());

describe('useChatComposer prompt hand-over', () => {
    it('sends a prompt handed over by navigation, then clears it from the history entry', () => {
        const location = { pathname: '/skai', state: { id: 'handover-1', prompt: ' plot my data ' } };
        renderHook(() => useChatComposer({ location, navigate }), { wrapper });

        expect(sendMessage).toHaveBeenCalledWith(EMessageType.TEXT, 'plot my data');
        expect(navigate).toHaveBeenCalledWith('/skai', { replace: true, state: null });
    });

    it('leaves the history entry alone when nothing was handed over', () => {
        renderHook(() => useChatComposer({ location: { pathname: '/skai', state: null }, navigate }), { wrapper });

        expect(sendMessage).not.toHaveBeenCalled();
        expect(navigate).not.toHaveBeenCalled();
    });
});
