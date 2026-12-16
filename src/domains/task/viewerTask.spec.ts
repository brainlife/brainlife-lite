import api from '@/app/axios.config';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    authorizeViewerManifest,
    createViewerInstance,
    fetchViewerTask,
    listViewerTaskFiles,
    stopReviewTask,
    submitViewerTask,
    waitForViewer,
} from './viewerTask';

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

describe('viewer session requests', () => {
    const body = { name: 'Combined MRView', config: { brainlife: false } };

    it('sends no request config when the caller must not cancel creation', async () => {
        vi.mocked(api.post).mockResolvedValue({ data: { _id: 'instance' } });
        await expect(createViewerInstance(body)).resolves.toEqual({ _id: 'instance' });
        expect(api.post).toHaveBeenCalledWith(expect.stringMatching(/instance$/), body);
    });

    it('passes the abort signal when one is given', async () => {
        const signal = new AbortController().signal;
        vi.mocked(api.post).mockResolvedValue({ data: { task: { _id: 'task' } } });
        await expect(submitViewerTask({ name: 'viewer' }, { signal })).resolves.toEqual({ task: { _id: 'task' } });
        expect(api.post).toHaveBeenCalledWith(expect.stringMatching(/task$/), { name: 'viewer' }, { signal });
    });

    it('turns a refused manifest into the server message', async () => {
        vi.mocked(api.post).mockRejectedValue({ isAxiosError: true, response: { data: { message: 'Too large' } } });
        const request = { viewer: 'mrview', projectId: 'p', showTensorOnStart: true, layers: [] };
        await expect(authorizeViewerManifest(request, { signal: new AbortController().signal })).rejects.toThrow(
            'Too large'
        );
    });

    it('keeps the original error when the refusal has no message', async () => {
        const request = { viewer: 'mrview', projectId: 'p', showTensorOnStart: true, layers: [] };
        const signal = new AbortController().signal;
        const silent = { isAxiosError: true, response: { status: 403, data: {} } };
        vi.mocked(api.post).mockRejectedValueOnce(silent);
        await expect(authorizeViewerManifest(request, { signal })).rejects.toBe(silent);
        const offline = { isAxiosError: true, message: 'Network Error' };
        vi.mocked(api.post).mockRejectedValueOnce(offline);
        await expect(authorizeViewerManifest(request, { signal })).rejects.toBe(offline);
    });

    it("reads one task with the caller's abort signal", async () => {
        const signal = new AbortController().signal;
        vi.mocked(api.get).mockResolvedValue({ data: { _id: 'stage', status: 'running' } });
        await expect(fetchViewerTask('stage', { signal })).resolves.toEqual({ _id: 'stage', status: 'running' });
        expect(api.get).toHaveBeenCalledWith(expect.stringMatching(/task\/stage$/), { signal });
    });

    it('lists one folder of a staged task', async () => {
        vi.mocked(api.get).mockResolvedValue({ data: { files: [{ filename: 'track.tck' }] } });
        await expect(listViewerTaskFiles('task', 'tracts')).resolves.toEqual([{ filename: 'track.tck' }]);
        expect(api.get).toHaveBeenCalledWith(expect.stringMatching(/task\/ls\/task$/), {
            params: { p: 'tracts' },
            timeout: 20000,
        });
    });
});
