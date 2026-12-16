import { afterEach, describe, expect, it, vi } from 'vitest';
import api from '@/app/axios.config';
import { launchCombo } from './compatibleViewerLaunch';
import { MrViewScene } from './compatibleViewerScene';
import { buildProjectInstancesBaseFind } from '@/domains/instance/instanceQueries';
vi.mock('@/app/axios.config', () => ({ default: { post: vi.fn(), get: vi.fn(), put: vi.fn() } }));
afterEach(() => {
    vi.resetAllMocks();
});
const scene: MrViewScene = {
    version: 1,
    layers: [
        { datasetId: 'base', path: 't1.nii.gz', label: 'T1w', role: 'base', size: 10 },
        { datasetId: 'tensor', path: 'fa.nii.gz', label: 'FA', role: 'overlay', size: 20 },
        { datasetId: 'tract', path: 'track.tck', label: 'Left arcuate', role: 'tract', size: 30 },
    ],
};
const options = () => ({
    projectId: 'project',
    scene,
    signal: new AbortController().signal,
    onProgress: vi.fn(),
    onTask: vi.fn(),
});
function ready(groupId: number | null = 10, warnings: string[] = []) {
    vi.mocked(api.post)
        .mockResolvedValueOnce({
            data: {
                groupId,
                warnings,
                totalBytes: 60,
                session: { id: 'session-id', token: 'temporary-token', expiresAt: 123 },
            },
        })
        .mockResolvedValueOnce({ data: { _id: 'instance' } })
        .mockResolvedValueOnce({ data: { task: { _id: 'viewer' } } });
    vi.mocked(api.get)
        .mockResolvedValueOnce({ data: { status: 'running' } })
        .mockResolvedValueOnce({ data: 'https://worker.example/vnc' });
}
it.each(['mrview', 'itksnap'] as const)('%s compute is excluded from project analysis processes', async (viewer) => {
    ready();
    await launchCombo({ ...options(), viewer, scene: { ...scene, layers: scene.layers.slice(0, 2) } });
    const instance = vi.mocked(api.post).mock.calls[1][1] as {
        group_id: number;
        config: { brainlife: boolean; viewer: string };
    };
    expect(instance.group_id).toBe(10);
    expect(instance.config.viewer).toBe(viewer);
    expect(instance.config.brainlife).toBe(false);
    expect(instance.config.brainlife).not.toBe(buildProjectInstancesBaseFind(10)['config.brainlife']);
    expect(vi.mocked(api.post).mock.calls[2][1]).toMatchObject({ instance_id: 'instance' });
});
describe('project-scoped MrView handoff', () => {
    it('authorizes exact selected paths before starting compute and passes only the scoped session credential', async () => {
        ready();
        expect((await launchCombo(options())).taskId).toBe('viewer');
        expect(api.post).toHaveBeenNthCalledWith(
            1,
            expect.stringContaining('dataset/mrview/manifest'),
            {
                viewer: 'mrview',
                projectId: 'project',
                showTensorOnStart: true,
                layers: scene.layers.map(({ datasetId, path, role }) => ({ datasetId, path, role })),
            },
            expect.anything()
        );
        expect(api.post).toHaveBeenNthCalledWith(
            3,
            expect.stringMatching(/task$/),
            expect.objectContaining({
                config: expect.objectContaining({
                    type: 'mrview-combo',
                    input_self: true,
                    project_id: 'project',
                    mrview_session_id: 'session-id',
                    mrview_token: 'temporary-token',
                }),
                deps_config: [],
            })
        );
        expect(vi.mocked(api.post).mock.calls.some(([url]) => url.includes('dataset/stage'))).toBe(false);
    });
    it('public projects use the current user execution group, not the public project group', async () => {
        ready(null);
        await launchCombo(options());
        expect(vi.mocked(api.post).mock.calls[1][1]).not.toHaveProperty('group_id');
    });
    it('does not create any compute after project or file authorization fails', async () => {
        vi.mocked(api.post).mockRejectedValueOnce(new Error('Different project'));
        await expect(launchCombo(options())).rejects.toThrow('Different project');
        expect(api.post).toHaveBeenCalledTimes(1);
    });
    it('retains task ID when cancelled while task creation is in flight', async () => {
        ready();
        const controller = new AbortController();
        const opts = { ...options(), signal: controller.signal, onTask: vi.fn(() => controller.abort()) };
        await expect(launchCombo(opts)).rejects.toThrow();
        expect(opts.onTask).toHaveBeenCalledWith('viewer');
    });
});
it('sends the requested initial visibility separately from files to load', async () => {
    ready();
    const opts = options();
    opts.scene = { ...opts.scene, showTensorOnStart: false };
    await launchCombo(opts);
    expect(vi.mocked(api.post).mock.calls[0][1]).toMatchObject({ showTensorOnStart: false });
});

it('authorizes ITK-SNAP and launches its task with the existing protected credential handoff', async () => {
    ready();
    await launchCombo({
        ...options(),
        viewer: 'itksnap',
        scene: {
            version: 1,
            layers: [
                scene.layers[0],
                scene.layers[1],
                { datasetId: 'mask', path: 'mask.nii.gz', label: 'Mask', role: 'segmentation' },
            ],
        },
    });
    expect(vi.mocked(api.post).mock.calls[0][1]).toMatchObject({ viewer: 'itksnap' });
    expect(vi.mocked(api.post).mock.calls[2][1]).toMatchObject({
        name: 'brainlife.itksnap-combo',
        config: { type: 'itksnap-combo', mrview_session_id: 'session-id', mrview_token: 'temporary-token' },
    });
});

it('shows the compatibility explanation without creating an instance or task', async () => {
    const message =
        'Cannot load segmentation: dimensions differ (256 × 256 × 256 versus base 182 × 218 × 182). Select the matching anatomical volume.';
    vi.mocked(api.post).mockRejectedValueOnce({ isAxiosError: true, response: { status: 422, data: { message } } });
    const opts = {
        ...options(),
        viewer: 'itksnap' as const,
        scene: {
            version: 1 as const,
            layers: [
                scene.layers[0],
                { datasetId: 'parc', path: 'parc.nii.gz', label: 'Parcellation', role: 'segmentation' as const },
            ],
        },
    };
    await expect(launchCombo(opts)).rejects.toThrow(message);
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(opts.onTask).not.toHaveBeenCalled();
});

it('reports compatibility warnings and continues launching the viewer', async () => {
    ready(10, ['Possible segmentation incompatibility']);
    const onWarnings = vi.fn();
    const result = await launchCombo({ ...options(), onWarnings });
    expect(onWarnings).toHaveBeenCalledWith(['Possible segmentation incompatibility']);
    expect(result.taskId).toBe('viewer');
});
