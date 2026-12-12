import { afterEach, describe, expect, it, vi } from 'vitest';
import api from '@/app/axios.config';
import { buildScene } from './review';
import { launchReview, waitForViewer } from './launchReview';

vi.mock('@/app/axios.config', () => ({ default: { post: vi.fn(), get: vi.fn(), put: vi.fn() } }));
afterEach(() => {
    vi.resetAllMocks();
    vi.useRealTimers();
});

const reference = { datasetId: 'a'.repeat(24), path: 'DMRI.nii.gz' };
const result = { datasetId: 'b'.repeat(24), path: 'PSOCT_to_DMRI.nii.gz' };
const options = () => ({
    groupId: 10,
    title: 'Review',
    reference,
    result,
    scene: buildScene('M', 'PSOCT_to_DMRI', 'outline', reference.path, result.path),
    signal: new AbortController().signal,
    onProgress: vi.fn(),
    onTask: vi.fn(),
});

describe('isolated review launch', () => {
    it('launches S3 images without registering or staging datasets', async () => {
        vi.mocked(api.post)
            .mockResolvedValueOnce({ data: { _id: 'instance' } })
            .mockResolvedValueOnce({ data: { task: { _id: 'viewer' } } });
        vi.mocked(api.get)
            .mockResolvedValueOnce({ data: { status: 'running' } })
            .mockResolvedValueOnce({ data: 'https://worker.example/vnc' });
        const reference = {
            path: 'Data/Subject_M/DMRI.nii.gz',
            url: 'https://brainlife.s3.us-east-2.amazonaws.com/competition/Data/Subject_M/DMRI.nii.gz',
        };
        const result = {
            path: 'Team_A_method_1/Subject_M/PSOCT_to_DMRI.nii.gz',
            url: 'https://brainlife.s3.us-east-2.amazonaws.com/competition/Team_A_method_1/Subject_M/PSOCT_to_DMRI.nii.gz',
        };
        await launchReview({ ...options(), reference, result });
        expect(api.post).toHaveBeenCalledTimes(2);
        expect(api.post).toHaveBeenLastCalledWith(
            expect.stringContaining('task'),
            expect.objectContaining({
                deps_config: [],
                config: expect.objectContaining({
                    input_self: true,
                    type: 'fsleyes-review',
                    review_scene: expect.objectContaining({
                        reference: expect.objectContaining({ url: reference.url }),
                        result: expect.objectContaining({ url: result.url }),
                    }),
                }),
            }),
            expect.anything()
        );
    });
    it('stages both images and submits a distinct viewer with scene and dependencies', async () => {
        vi.mocked(api.post)
            .mockResolvedValueOnce({ data: { _id: 'instance' } })
            .mockResolvedValueOnce({
                data: {
                    task: {
                        _id: 'stage',
                        instance_id: 'instance',
                        status: 'finished',
                        config: {
                            _outputs: [
                                { dataset_id: reference.datasetId, subdir: 'reference' },
                                { dataset_id: result.datasetId, subdir: 'result' },
                            ],
                        },
                    },
                },
            })
            .mockResolvedValueOnce({ data: { task: { _id: 'viewer' } } });
        vi.mocked(api.get)
            .mockResolvedValueOnce({ data: { status: 'running' } })
            .mockResolvedValueOnce({ data: 'https://worker.example/vnc/123/vnc.html\n' });
        const launched = await launchReview(options());
        expect(launched.taskId).toBe('viewer');
        expect(api.post).toHaveBeenNthCalledWith(
            2,
            expect.stringContaining('dataset/stage'),
            { instance_id: 'instance', dataset_ids: [reference.datasetId, result.datasetId] },
            expect.anything()
        );
        expect(api.post).toHaveBeenNthCalledWith(
            3,
            expect.stringContaining('task'),
            expect.objectContaining({
                name: 'brainlife.fsleyes-review',
                service: 'brainlife/abcd-novnc',
                config: expect.objectContaining({
                    type: 'fsleyes-review',
                    review_scene: expect.objectContaining({
                        reference: { path: 'reference/DMRI.nii.gz', range: [0, 0.7] },
                        result: { path: 'result/PSOCT_to_DMRI.nii.gz', range: [0, 40], threshold: [15, 50] },
                    }),
                }),
                deps_config: [{ task: 'stage', subdirs: ['reference', 'result'] }],
            }),
            expect.anything()
        );
    });

    it('does not launch a viewer when staging fails', async () => {
        vi.mocked(api.post)
            .mockResolvedValueOnce({ data: { _id: 'instance' } })
            .mockResolvedValueOnce({ data: { task: { _id: 'stage', status: 'failed', status_msg: 'Missing data' } } });
        await expect(launchReview(options())).rejects.toThrow('Missing data');
        expect(api.post).toHaveBeenCalledTimes(2);
    });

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
