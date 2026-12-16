import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { launchReview } from '../launchReview';
import { stopReviewTask, waitForViewer } from '@/domains/task/viewerTask';
import { ReviewConfig } from '../review';
import { useReviewSession } from './useReviewSession';

vi.mock('../launchReview', () => ({ launchReview: vi.fn() }));
vi.mock('@/domains/task/viewerTask', () => ({ stopReviewTask: vi.fn(), waitForViewer: vi.fn() }));

const image = {
    path: 'image.nii.gz',
    url: 'https://brainlife.s3.us-east-2.amazonaws.com/competition/image.nii.gz',
};
const config: ReviewConfig = {
    title: 'Assessment review',
    references: { M: { DMRI: image, PSOCT: image }, V: { DMRI: image, PSOCT: image } },
    submissions: [
        {
            id: 'a1',
            label: 'Team A / method 1',
            subjects: { M: { PSOCT_to_DMRI: image, DMRI_to_PSOCT: image }, V: { PSOCT_to_DMRI: image } },
        },
    ],
};

afterEach(() => vi.resetAllMocks());

describe('useReviewSession', () => {
    it('starts with the first submission and builds the scene', () => {
        const { result } = renderHook(() => useReviewSession(config, 7));
        expect(result.current.submission).toBe('a1');
        expect(result.current.subject).toBe('M');
        expect(result.current.direction).toBe('PSOCT_to_DMRI');
        expect(result.current.mode).toBe('outline');
        expect(result.current.pair).toBeDefined();
        expect(result.current.scene).toBeDefined();
        expect(result.current.selectionError).toBe('');
        expect(result.current.locked).toBe(false);
        expect(result.current.inventory.length).toBeGreaterThan(0);
    });

    it('reports a selection error when no image exists for the choice', () => {
        const { result } = renderHook(() => useReviewSession(config, 7));
        act(() => result.current.setSubject('V'));
        act(() => result.current.setDirection('DMRI_to_PSOCT'));
        expect(result.current.selectionError).not.toBe('');
        expect(result.current.pair).toBeUndefined();
        expect(result.current.scene).toBeUndefined();
    });

    it('does not launch without a pair', async () => {
        const { result } = renderHook(() => useReviewSession(config, 7));
        act(() => result.current.setSubject('V'));
        act(() => result.current.setDirection('DMRI_to_PSOCT'));
        await act(() => result.current.handleReviewLaunch());
        expect(launchReview).not.toHaveBeenCalled();
    });

    it('launches, locks the selection and exposes the viewer url', async () => {
        vi.mocked(launchReview).mockImplementation(async (options) => {
            options.onTask('task-1');
            options.onProgress('Working');
            return { url: 'https://worker.example/vnc' } as Awaited<ReturnType<typeof launchReview>>;
        });
        const { result } = renderHook(() => useReviewSession(config, 7));
        await act(() => result.current.handleReviewLaunch());
        expect(vi.mocked(launchReview).mock.calls[0][0].groupId).toBe(7);
        expect(result.current.url).toBe('https://worker.example/vnc');
        expect(result.current.progress).toBe('Viewer desktop is ready.');
        expect(result.current.taskId).toBe('task-1');
        expect(result.current.busy).toBe(false);
        expect(result.current.locked).toBe(true);
    });

    it('shows the launch error message', async () => {
        vi.mocked(launchReview).mockRejectedValue(new Error('Launch failed'));
        const { result } = renderHook(() => useReviewSession(config, 7));
        await act(() => result.current.handleReviewLaunch());
        expect(result.current.error).toBe('Launch failed');
        expect(result.current.busy).toBe(false);
    });

    it('reconnects to the viewer for the running task', async () => {
        vi.mocked(launchReview).mockImplementation(async (options) => {
            options.onTask('task-1');
            throw new Error('Lost');
        });
        vi.mocked(waitForViewer).mockResolvedValue('https://worker.example/again');
        const { result } = renderHook(() => useReviewSession(config, 7));
        await act(() => result.current.handleReviewLaunch());
        await act(() => result.current.handleSessionReconnect());
        expect(waitForViewer).toHaveBeenCalledWith('task-1', expect.any(AbortSignal), expect.any(Function));
        expect(result.current.url).toBe('https://worker.example/again');
        expect(result.current.progress).toBe('Viewer desktop is ready.');
    });

    it('shows the reconnect error message', async () => {
        vi.mocked(launchReview).mockImplementation(async (options) => {
            options.onTask('task-1');
            throw new Error('Lost');
        });
        vi.mocked(waitForViewer).mockRejectedValue(new Error('No viewer'));
        const { result } = renderHook(() => useReviewSession(config, 7));
        await act(() => result.current.handleReviewLaunch());
        await act(() => result.current.handleSessionReconnect());
        expect(result.current.error).toBe('No viewer');
    });

    it('does not reconnect without a task', async () => {
        const { result } = renderHook(() => useReviewSession(config, 7));
        await act(() => result.current.handleSessionReconnect());
        expect(waitForViewer).not.toHaveBeenCalled();
    });

    it('stops the session and clears the task and url', async () => {
        vi.mocked(launchReview).mockImplementation(async (options) => {
            options.onTask('task-1');
            return { url: 'https://worker.example/vnc' } as Awaited<ReturnType<typeof launchReview>>;
        });
        vi.mocked(stopReviewTask).mockResolvedValue(undefined);
        const { result } = renderHook(() => useReviewSession(config, 7));
        await act(() => result.current.handleReviewLaunch());
        await act(() => result.current.handleSessionStop());
        expect(stopReviewTask).toHaveBeenCalledWith('task-1');
        await waitFor(() => expect(result.current.taskId).toBe(''));
        expect(result.current.url).toBe('');
        expect(result.current.stopping).toBe(false);
        expect(result.current.progress).toBe('Session stop requested. You can choose another view.');
    });

    it('shows the stop error and keeps the task', async () => {
        vi.mocked(launchReview).mockImplementation(async (options) => {
            options.onTask('task-1');
            throw new Error('Lost');
        });
        vi.mocked(stopReviewTask).mockRejectedValue(new Error('Cannot stop'));
        const { result } = renderHook(() => useReviewSession(config, 7));
        await act(() => result.current.handleReviewLaunch());
        await act(() => result.current.handleSessionStop());
        expect(result.current.error).toBe('Cannot stop');
        expect(result.current.taskId).toBe('task-1');
    });

    it('does not stop without a task', async () => {
        const { result } = renderHook(() => useReviewSession(config, 7));
        await act(() => result.current.handleSessionStop());
        expect(stopReviewTask).not.toHaveBeenCalled();
    });
});
