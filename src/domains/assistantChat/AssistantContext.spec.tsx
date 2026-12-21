import { render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AssistantProvider } from './AssistantContext';
import useAssistant from '@/domains/assistant/useAssistant';

vi.mock('@/domains/assistant/useAssistant', () => ({ default: vi.fn(() => ({})) }));

const auth = { jwt: 'test-jwt', payload: { id: 'user-1', sub: 'user-1' } };

const renderAt = (path: string, syncUrl?: boolean) =>
    render(
        <MemoryRouter initialEntries={[path]}>
            <Routes>
                <Route
                    path="/skai/:sessionId?"
                    element={
                        <AssistantProvider auth={auth} syncUrl={syncUrl}>
                            {null}
                        </AssistantProvider>
                    }
                />
            </Routes>
        </MemoryRouter>
    );

const urlPassedToHook = () => vi.mocked(useAssistant).mock.lastCall?.[0].url;

beforeEach(() => vi.clearAllMocks());

describe('AssistantProvider', () => {
    it('hands the session id in the URL and the router to the hook', () => {
        renderAt('/skai/s1');
        expect(urlPassedToHook()).toEqual({ sessionId: 's1', navigate: expect.any(Function) });
    });

    it('passes no URL sync to the hook when embedded in another page', () => {
        renderAt('/skai/s1', false);
        expect(urlPassedToHook()).toBeUndefined();
    });
});
