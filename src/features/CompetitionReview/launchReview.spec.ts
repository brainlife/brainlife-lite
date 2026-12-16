import { afterEach, describe, expect, it, vi } from 'vitest';
import api from '@/app/axios.config';
import { buildScene } from './review';
import { launchReview } from './launchReview';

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
});
