import { ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import api from '@/app/axios.config';
import { EDatasetStatus, IDataset } from '@/domains/dataset/Dataset.model';
import { layerKey } from '@/features/ProjectData/compatibleViewerScene';
import { useCompatibleViewerSelection } from './useCompatibleViewerSelection';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));

const dataset = (id: string, name: string, subject = '01'): IDataset => ({
    _id: id,
    datatype: { name },
    meta: { subject },
    status: EDatasetStatus.ARCHIVED,
    storage: 's3fs',
    tags: [id],
});
const t1 = dataset('anatomy', 'neuro/anat/t1w');
const tensor = dataset('tensor-one', 'neuro/tensor');
const tract = dataset('left-arcuate', 'neuro/track/tck');
const extraTensor = dataset('tensor-two', 'neuro/tensor');
const mask = dataset('mask-extra', 'neuro/mask');

const dwi = dataset('diffusion', 'neuro/dwi');

function mockApi(overrides: Record<string, string[]> = {}) {
    vi.mocked(api.get).mockImplementation(async (url) => {
        if (url.endsWith('/mrview-files')) {
            const id = Object.keys(overrides).find((key) => url.includes(key));
            return {
                data: {
                    files: (id
                        ? overrides[id]
                        : url.includes('anatomy')
                          ? ['t1.nii.gz']
                          : url.includes('tensor')
                            ? ['fa.nii.gz', 'rd.nii.gz']
                            : url.includes('mask')
                              ? ['mask.nii.gz']
                              : url.includes('diffusion')
                                ? ['dwi.nii.gz']
                                : ['track.tck']
                    ).map((name) => ({ name, size: 1024 })),
                },
            } as never;
        }
        return { data: { datasets: [t1, tensor, tract, extraTensor, mask], count: 5 } } as never;
    });
}

function setup(initialDatasets: IDataset[], viewer: 'mrview' | 'itksnap' = 'mrview', installMock = mockApi) {
    installMock();
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
    const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    return renderHook(() => useCompatibleViewerSelection({ projectId: 'project', initialDatasets, viewer }), {
        wrapper,
    });
}
const settled = (view: ReturnType<typeof setup>) =>
    waitFor(() => {
        expect(view.result.current.files.isFetching).toBe(false);
        expect(view.result.current.related.isFetching).toBe(false);
        expect(view.result.current.availableFiles.length).toBeGreaterThan(0);
    });

describe('useCompatibleViewerSelection', () => {
    it('starts with the T1w as base, the initial datasets chosen and only MrView-compatible related datasets offered', async () => {
        const view = setup([t1, tensor, tract]);
        expect(view.result.current.base).toBe('anatomy');
        expect(view.result.current.chosen).toEqual(['anatomy', 'tensor-one', 'left-arcuate']);
        expect(view.result.current.group).toBe('01');
        await settled(view);
        expect(view.result.current.current.map((item) => item._id)).toEqual([
            'anatomy',
            'tensor-one',
            'left-arcuate',
            'tensor-two',
        ]);
    });

    it('builds a scene from the enabled files, leaving non-FA tensor maps off', async () => {
        const view = setup([t1, tensor, tract]);
        await settled(view);
        expect(view.result.current.scene.layers.map((layer) => layer.path)).toEqual([
            't1.nii.gz',
            'fa.nii.gz',
            'track.tck',
        ]);
        expect(view.result.current.problem).toBe('');
    });

    it('toggles a file and a dataset', async () => {
        const view = setup([t1, tensor, tract]);
        await settled(view);
        const rd = view.result.current.availableFiles.find((file) => file.path === 'rd.nii.gz')!;
        act(() => view.result.current.onFileToggle(layerKey(rd), true));
        expect(view.result.current.isLayerEnabled(rd)).toBe(true);

        act(() => view.result.current.onDatasetToggle('tensor-two', true));
        expect(view.result.current.chosen).toContain('tensor-two');
        act(() => view.result.current.onDatasetToggle('tensor-two', false));
        expect(view.result.current.chosen).not.toContain('tensor-two');
    });

    it('resets file choices when the base changes', async () => {
        const view = setup([t1, tensor, tract]);
        await settled(view);
        const rd = view.result.current.availableFiles.find((file) => file.path === 'rd.nii.gz')!;
        act(() => view.result.current.onFileToggle(layerKey(rd), true));
        act(() => view.result.current.onBaseChange('tensor-one'));
        expect(view.result.current.base).toBe('tensor-one');
        await waitFor(() => expect(view.result.current.files.isFetching).toBe(false));
        expect(view.result.current.isLayerEnabled(rd)).toBe(false);
    });

    it('chooses a single base file', async () => {
        const view = setup([tensor, tract]);
        await waitFor(() => expect(view.result.current.availableFiles.length).toBeGreaterThan(0));
        const baseFiles = view.result.current.availableFiles.filter((file) => file.role === 'base');
        expect(baseFiles).toHaveLength(2);
        act(() => view.result.current.onBaseFileChange(layerKey(baseFiles[1])));
        expect(view.result.current.scene.layers.filter((layer) => layer.role === 'base')).toEqual([baseFiles[1]]);
    });

    it('treats a segmentation as an additional image when the load mode says so (ITK-SNAP)', async () => {
        const view = setup([t1, mask], 'itksnap');
        await settled(view);
        await waitFor(() =>
            expect(view.result.current.scene.layers.some((layer) => layer.datasetId === 'mask-extra')).toBe(true)
        );
        expect(view.result.current.scene.layers.find((layer) => layer.datasetId === 'mask-extra')!.role).toBe(
            'segmentation'
        );
        act(() => view.result.current.onLoadModeChange('mask-extra', true));
        expect(view.result.current.scene.layers.find((layer) => layer.datasetId === 'mask-extra')!.role).toBe(
            'overlay'
        );
        expect(view.result.current.additionalImages).toEqual({ 'mask-extra': true });
    });

    it('reports a problem for a selection with a second subject', () => {
        const view = setup([t1, dataset('other', 'neuro/dwi', '02')]);
        expect(view.result.current.problem).toBe('Choose datasets from exactly one subject.');
    });

    it('gives the base role to the chosen base and overlay to other base candidates', async () => {
        const view = setup([t1, dwi]);
        expect(view.result.current.selectedRole(t1)).toBe('base');
        expect(view.result.current.selectedRole(dwi)).toBe('overlay');
        act(() => view.result.current.onBaseChange('diffusion'));
        expect(view.result.current.selectedRole(dwi)).toBe('base');
        expect(view.result.current.selectedRole(t1)).toBe('overlay');
        await waitFor(() => expect(view.result.current.files.isFetching).toBe(false));
    });

    it('keeps the base dataset selected even when it is not in the chosen list', async () => {
        const view = setup([t1, tensor, tract]);
        await settled(view);
        act(() => view.result.current.onDatasetToggle('anatomy', false));
        expect(view.result.current.chosen).not.toContain('anatomy');
        await waitFor(() => expect(view.result.current.files.isFetching).toBe(false));
        expect(view.result.current.availableFiles.map((file) => file.path)).toContain('t1.nii.gz');
    });

    it('exposes a failed file inventory and withholds the empty-files problem', async () => {
        const view = setup([t1, tensor, tract], 'mrview', () => {
            vi.mocked(api.get).mockImplementation(async (url) => {
                if (url.endsWith('/mrview-files')) throw new Error('inventory down');
                return { data: { datasets: [t1, tensor, tract], count: 3 } } as never;
            });
        });
        await waitFor(() => expect(view.result.current.files.isError).toBe(true));
        expect((view.result.current.files.error as Error).message).toBe('inventory down');
        expect(view.result.current.availableFiles).toEqual([]);
        expect(view.result.current.problem).toBe('');
    });

    it('reports missing files once settled but not while refetching', async () => {
        const view = setup([tensor, tract], 'mrview', () => mockApi({ 'tensor-one': [] }));
        await waitFor(() => expect(view.result.current.problem).toContain('No supported image files'));
        const releases: (() => void)[] = [];
        vi.mocked(api.get).mockImplementation(
            () => new Promise((resolve) => releases.push(() => resolve({ data: { files: [] } } as never)))
        );
        act(() => void view.result.current.files.refetch());
        await waitFor(() => expect(view.result.current.files.isFetching).toBe(true));
        expect(view.result.current.problem).toBe('');
        releases.forEach((release) => release());
        await waitFor(() => expect(view.result.current.files.isFetching).toBe(false));
    });

    it('keeps earlier file toggles when a base file is chosen', async () => {
        const view = setup([tensor, tract]);
        await waitFor(() =>
            expect(view.result.current.availableFiles.map((file) => file.path)).toEqual(
                expect.arrayContaining(['track.tck', 'rd.nii.gz'])
            )
        );
        const track = view.result.current.availableFiles.find((file) => file.path === 'track.tck')!;
        const baseFile = view.result.current.availableFiles.find((file) => file.path === 'rd.nii.gz')!;
        expect(view.result.current.isLayerEnabled(track)).toBe(true);
        act(() => view.result.current.onFileToggle(layerKey(track), false));
        act(() => view.result.current.onBaseFileChange(layerKey(baseFile)));
        expect(view.result.current.isLayerEnabled(track)).toBe(false);
        expect(view.result.current.isLayerEnabled(baseFile)).toBe(true);
    });
});
