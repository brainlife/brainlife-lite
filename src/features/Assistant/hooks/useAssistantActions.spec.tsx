import { act, renderHook } from '@testing-library/react';
import { SnackbarProvider } from 'notistack';
import useAssistantActions from './useAssistantActions';

const mockEnqueueSnackbar = vi.fn();
vi.mock('notistack', async (importOriginal) => ({
    ...(await importOriginal<typeof import('notistack')>()),
    useSnackbar: () => ({ enqueueSnackbar: mockEnqueueSnackbar }),
}));

function setup(overrides: Partial<Parameters<typeof useAssistantActions>[0]> = {}) {
    const input = {
        startNewChat: vi.fn().mockResolvedValue(undefined),
        deleteSession: vi.fn().mockResolvedValue(undefined),
        shareSession: vi.fn().mockResolvedValue('tok'),
        currentSessionId: 'session-1',
        messageCount: 2,
        ...overrides,
    };
    const { result } = renderHook(() => useAssistantActions(input), { wrapper: SnackbarProvider });
    return { input, result };
}

const originalClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    if (originalClipboard) Object.defineProperty(navigator, 'clipboard', originalClipboard);
    else delete (navigator as { clipboard?: unknown }).clipboard;
});

beforeEach(() => {
    mockEnqueueSnackbar.mockReset();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

describe('useAssistantActions', () => {
    it('asks for a conversation before sharing an empty one', async () => {
        const { input, result } = setup({ messageCount: 0 });
        await act(() => result.current.handleShare());
        expect(input.shareSession).not.toHaveBeenCalled();
        expect(mockEnqueueSnackbar).toHaveBeenCalledWith('Start a conversation to share it', { variant: 'info' });
    });

    it('copies the share link in a secure context', async () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
        vi.stubGlobal('isSecureContext', true);
        const { result } = setup();
        await act(() => result.current.handleShare());
        expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/skai/shared/tok`);
        expect(mockEnqueueSnackbar).toHaveBeenCalledWith('Share link copied to clipboard', { variant: 'success' });
    });

    it('shows the link when the page is not a secure context', async () => {
        vi.stubGlobal('isSecureContext', false);
        const { result } = setup();
        await act(() => result.current.handleShare());
        expect(mockEnqueueSnackbar).toHaveBeenCalledWith(`Share link: ${window.location.origin}/skai/shared/tok`, {
            variant: 'info',
        });
    });

    it('reports an error when there is no share token', async () => {
        const { result } = setup({ shareSession: vi.fn().mockResolvedValue(null) });
        await act(() => result.current.handleShare());
        expect(mockEnqueueSnackbar).toHaveBeenCalledWith('Could not create share link', { variant: 'error' });
    });

    it('starts a new chat and reports a failure', async () => {
        const ok = setup();
        await act(() => ok.result.current.handleNewChat());
        expect(ok.input.startNewChat).toHaveBeenCalled();

        const failing = setup({ startNewChat: vi.fn().mockRejectedValue(new Error('x')) });
        await act(() => failing.result.current.handleNewChat());
        expect(mockEnqueueSnackbar).toHaveBeenCalledWith('There was an error', { variant: 'error' });
    });

    it('deletes a session and reports a failure', async () => {
        const { input, result } = setup({ deleteSession: vi.fn().mockRejectedValue(new Error('x')) });
        await act(async () => result.current.handleSessionDelete('s2'));
        expect(input.deleteSession).toHaveBeenCalledWith('s2');
        expect(mockEnqueueSnackbar).toHaveBeenCalledWith('Could not delete conversation', { variant: 'error' });
    });
});
