import api from '@/app/axios.config';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { stopReviewTask, waitForViewer } from './viewerTask';

vi.mock('@/app/axios.config', () => ({ default: { post: vi.fn(), get: vi.fn(), put: vi.fn() } }));
afterEach(() => {
    vi.resetAllMocks();
    vi.useRealTimers();
});

describe('stopReviewTask', () => {
    it('stops a task that is still running', async () => {
        vi.mocked(api.get).mockResolvedValueOnce({ data: { status: 'running' } });
        await stopReviewTask('viewer');
        expect(api.put).toHaveBeenCalledWith(expect.stringContaining('task/stop/viewer'));
    });

    it('leaves a task that already finished alone', async () => {
        vi.mocked(api.get).mockResolvedValueOnce({ data: { status: 'finished' } });
        await stopReviewTask('viewer');
        expect(api.put).not.toHaveBeenCalled();
    });
});

describe('waitForViewer', () => {
    it('reports a failed viewer rather than polling forever', async () => {
        vi.mocked(api.get).mockResolvedValueOnce({ data: { status: 'failed', status_msg: 'Image unavailable' } });
        await expect(waitForViewer('viewer', new AbortController().signal, vi.fn())).rejects.toThrow(
            'Image unavailable'
        );
    });

    it('rejects a non-web desktop URL', async () => {
        vi.mocked(api.get)
            .mockResolvedValueOnce({ data: { status: 'running' } })
            .mockResolvedValueOnce({ data: 'javascript:alert(1)' });
        await expect(waitForViewer('viewer', new AbortController().signal, vi.fn())).rejects.toThrow('invalid address');
    });

    it.each([
        { status: 404 },
        { status: 500, data: 'Error: No such file -- /mnt/scratch/brlife/vis-workdir/instance/task/url.txt' },
        { status: 500, data: { message: 'Error: ENOENT -- /scratch/instance/task/url.txt' } },
    ])('waits for url.txt when the worker is running but VNC is not ready (%j)', async (response) => {
        vi.useFakeTimers();
        vi.mocked(api.get)
            .mockResolvedValueOnce({ data: { status: 'running' } })
            .mockRejectedValueOnce({ isAxiosError: true, response })
            .mockResolvedValueOnce({ data: { status: 'running' } })
            .mockResolvedValueOnce({ data: 'https://worker.example/vnc' });
        const promise = waitForViewer('viewer', new AbortController().signal, vi.fn());
        await vi.advanceTimersByTimeAsync(3000);
        await expect(promise).resolves.toBe('https://worker.example/vnc');
    });

    it.each([401, 403, 500])('does not hide unrelated HTTP %s errors', async (status) => {
        const error = { isAxiosError: true, response: { status, data: 'SFTP connection failed' } };
        vi.mocked(api.get)
            .mockResolvedValueOnce({ data: { status: 'running' } })
            .mockRejectedValueOnce(error);
        await expect(waitForViewer('viewer', new AbortController().signal, vi.fn())).rejects.toBe(error);
        expect(api.get).toHaveBeenCalledTimes(2);
    });

    it('reports a failed task after a missing connection file instead of retrying forever', async () => {
        vi.useFakeTimers();
        vi.mocked(api.get)
            .mockResolvedValueOnce({ data: { status: 'running' } })
            .mockRejectedValueOnce({
                isAxiosError: true,
                response: { status: 500, data: 'No such file -- /task/url.txt' },
            })
            .mockResolvedValueOnce({ data: { status: 'failed', status_msg: 'Docker pull failed' } });
        const promise = expect(waitForViewer('viewer', new AbortController().signal, vi.fn())).rejects.toThrow(
            'Docker pull failed'
        );
        await vi.advanceTimersByTimeAsync(3000);
        await promise;
    });

    it('cancels polling when leaving the page', async () => {
        const controller = new AbortController();
        controller.abort();
        await expect(waitForViewer('viewer', controller.signal, vi.fn())).rejects.toThrow();
        expect(api.get).not.toHaveBeenCalled();
    });
});
