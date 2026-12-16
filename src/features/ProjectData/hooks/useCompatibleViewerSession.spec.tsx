import { ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import api from '@/app/axios.config';
import { launchCombo } from '@/features/ProjectData/compatibleViewerLaunch';
import { MrViewScene } from '@/features/ProjectData/compatibleViewerScene';
import { stopReviewTask } from '@/domains/task/viewerTask';
import { useCompatibleViewerSession } from './useCompatibleViewerSession';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
vi.mock('@/features/ProjectData/compatibleViewerLaunch', () => ({ launchCombo: vi.fn() }));
vi.mock('@/domains/task/viewerTask', () => ({ stopReviewTask: vi.fn() }));

const scene: MrViewScene = { version: 1, layers: [] };

function setup(hasProject = true) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
    const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    return renderHook(() => useCompatibleViewerSession({ projectId: 'project', viewer: 'mrview', hasProject }), {
        wrapper,
    });
}

beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(api.get).mockResolvedValue({ data: null } as never);
});

describe('useCompatibleViewerSession', () => {
    it('launches, stores the url and task, and locks the session', async () => {
        vi.mocked(launchCombo).mockImplementation(async (options) => {
            options.onTask?.('task-1');
            options.onProgress?.('Preparing');
            options.onWarnings?.(['careful']);
            return { url: 'https://viewer.test' } as never;
        });
        const view = setup();
        await act(async () => view.result.current.launch(scene, ''));
        expect(view.result.current.url).toBe('https://viewer.test');
        expect(view.result.current.taskId).toBe('task-1');
        expect(view.result.current.compatibilityWarnings).toEqual(['careful']);
        expect(view.result.current.progress).toBe('');
        expect(view.result.current.busy).toBe(false);
        expect(view.result.current.locked).toBe(true);
        await waitFor(() => expect(api.get).toHaveBeenCalled());
    });

    it.each([
        ['there is a problem', true, 'Bad selection'],
        ['the project has not loaded', false, ''],
    ])('does not launch when %s', async (_, hasProject, problem) => {
        const view = setup(hasProject);
        await act(async () => view.result.current.launch(scene, problem));
        expect(launchCombo).not.toHaveBeenCalled();
    });

    it('does not launch again while locked', async () => {
        vi.mocked(launchCombo).mockImplementation(async (options) => {
            options.onTask?.('task-1');
            return { url: 'u' } as never;
        });
        const view = setup();
        await act(async () => view.result.current.launch(scene, ''));
        await act(async () => view.result.current.launch(scene, ''));
        expect(launchCombo).toHaveBeenCalledTimes(1);
    });

    it('shows the error message from a failed launch, or a fallback', async () => {
        vi.mocked(launchCombo).mockRejectedValueOnce(new Error('boom')).mockRejectedValueOnce('nope');
        const view = setup();
        await act(async () => view.result.current.launch(scene, ''));
        expect(view.result.current.error).toBe('boom');
        expect(view.result.current.locked).toBe(false);
        await act(async () => view.result.current.launch(scene, ''));
        expect(view.result.current.error).toBe('Unable to open MrView.');
        act(() => view.result.current.clearError());
        expect(view.result.current.error).toBe('');
    });

    it('stops a running session and clears the url', async () => {
        vi.mocked(launchCombo).mockImplementation(async (options) => {
            options.onTask?.('task-1');
            return { url: 'u' } as never;
        });
        vi.mocked(stopReviewTask).mockResolvedValue(undefined as never);
        const view = setup();
        await act(async () => view.result.current.launch(scene, ''));
        await act(async () => view.result.current.stop());
        expect(stopReviewTask).toHaveBeenCalledWith('task-1');
        expect(view.result.current.taskId).toBe('');
        expect(view.result.current.url).toBe('');
        expect(view.result.current.progress).toBe('Session stopped.');
        expect(view.result.current.locked).toBe(false);
    });

    it('keeps the session and shows an error when stopping fails', async () => {
        vi.mocked(launchCombo).mockImplementation(async (options) => {
            options.onTask?.('task-1');
            return { url: 'u' } as never;
        });
        vi.mocked(stopReviewTask).mockRejectedValue('x');
        const view = setup();
        await act(async () => view.result.current.launch(scene, ''));
        await act(async () => view.result.current.stop());
        expect(view.result.current.error).toBe('Unable to stop the session.');
        expect(view.result.current.taskId).toBe('task-1');
    });

    it('does nothing when stopping without a task', async () => {
        const view = setup();
        await act(async () => view.result.current.stop());
        expect(stopReviewTask).not.toHaveBeenCalled();
    });

    it('aborts the launch on unmount', async () => {
        let signal: AbortSignal | undefined;
        vi.mocked(launchCombo).mockImplementation(async (options) => {
            signal = options.signal;
            return new Promise(() => undefined);
        });
        const view = setup();
        act(() => void view.result.current.launch(scene, ''));
        view.unmount();
        expect(signal?.aborted).toBe(true);
    });
});
