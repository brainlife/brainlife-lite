import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import NiiVueViewer from './NiiVueViewer';

const niivueMocks = vi.hoisted(() => ({
    addMesh: vi.fn(),
    loadOmeZarrVolumes: vi.fn(),
    attachToCanvas: vi.fn(),
    loadVolumes: vi.fn(),
    removeMesh: vi.fn(),
    resize: vi.fn(),
    destroy: vi.fn(),
    options: vi.fn(),
}));

vi.mock('@niivue/niivue', () => ({
    loadOmeZarrVolumes: niivueMocks.loadOmeZarrVolumes,
    SLICE_TYPE: { MULTIPLANAR: 3, RENDER: 4 },
    SHOW_RENDER: { ALWAYS: 1, NEVER: 0 },
    NiiVue: class {
        meshes: { url: string }[] = [];
        constructor(options: unknown) {
            niivueMocks.options(options);
        }
        async addMesh(options: { url: string }) {
            await niivueMocks.addMesh(options);
            this.meshes.push({ url: options.url });
            return this;
        }
        async removeMesh(index: number) {
            niivueMocks.removeMesh(index);
            this.meshes.splice(index, 1);
        }
        attachToCanvas = niivueMocks.attachToCanvas;
        loadVolumes = niivueMocks.loadVolumes;
        resize = niivueMocks.resize;
        destroy = niivueMocks.destroy;
    },
}));

describe('NiiVueViewer tract selection', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        niivueMocks.attachToCanvas.mockResolvedValue(undefined);
        niivueMocks.addMesh.mockImplementation(async ({ url }: { url: string }) => ({ id: url }));
    });

    it('loads only the first tract initially and lazily loads later selections', async () => {
        render(
            <NiiVueViewer
                fileUrl=""
                fileName="tracts"
                meshSources={[
                    { url: '/tracts/left.tck', name: 'left.tck', size: 1024 },
                    { url: '/tracts/right.tck', name: 'right.tck', size: 2048 },
                    { url: '/tracts/callosum.tck', name: 'callosum.tck', size: 4096 },
                ]}
            />
        );

        await waitFor(() => expect(niivueMocks.addMesh).toHaveBeenCalledTimes(1));
        expect(niivueMocks.addMesh).toHaveBeenLastCalledWith(expect.objectContaining({ url: '/tracts/left.tck' }));
        expect(niivueMocks.addMesh.mock.calls[0][0].tractOptions.colorBy).toBe('fixed');
        expect(screen.getByRole('checkbox', { name: 'left.tck' })).toBeChecked();
        expect(screen.getByRole('checkbox', { name: 'right.tck' })).not.toBeChecked();

        fireEvent.click(screen.getByRole('checkbox', { name: 'right.tck' }));

        await waitFor(() => expect(niivueMocks.addMesh).toHaveBeenCalledTimes(2));
        expect(niivueMocks.addMesh).toHaveBeenLastCalledWith(expect.objectContaining({ url: '/tracts/right.tck' }));

        fireEvent.click(screen.getByRole('checkbox', { name: 'left.tck' }));
        await waitFor(() => expect(niivueMocks.removeMesh).toHaveBeenCalledWith(0));
        // The right mesh shifts to index zero after the left one is removed.
        fireEvent.click(screen.getByRole('checkbox', { name: 'right.tck' }));
        await waitFor(() => expect(niivueMocks.removeMesh).toHaveBeenCalledTimes(2));
        expect(niivueMocks.removeMesh).toHaveBeenLastCalledWith(0);
    });

    it('uses direction colors for a single tract even when a fixed color was supplied', async () => {
        render(
            <NiiVueViewer
                fileUrl=""
                fileName="tracts"
                meshSources={[{ url: '/single.tck', name: 'single.tck', rgba255: [255, 0, 0, 255] }]}
            />
        );
        await waitFor(() => expect(niivueMocks.addMesh).toHaveBeenCalledTimes(1));
        expect(niivueMocks.addMesh.mock.calls[0][0].tractOptions).not.toHaveProperty('fixedColor');
    });

    it('switches views without reloading the volume', async () => {
        render(<NiiVueViewer fileUrl="/volume.nii" fileName="volume.nii" />);
        await waitFor(() => expect(niivueMocks.loadVolumes).toHaveBeenCalledTimes(1));
        const selector = screen.getByRole('combobox', { name: 'View' });
        expect(selector).toHaveValue('3d');
        fireEvent.change(selector, { target: { value: 'combined' } });
        fireEvent.change(selector, { target: { value: 'slices' } });
        expect(selector).toHaveValue('slices');
        expect(niivueMocks.loadVolumes).toHaveBeenCalledTimes(1);
    });

    it('loads OME-Zarr with a bounded resolution and passes decoded volumes to NiiVue', async () => {
        const volumes = [{ url: '/decoded.nii', name: 'Channel 1' }];
        niivueMocks.loadOmeZarrVolumes.mockResolvedValue(volumes);
        render(<NiiVueViewer fileUrl="https://example.org/sample.zarr" fileName="sample" isOmeZarr />);
        await waitFor(() => expect(niivueMocks.loadVolumes).toHaveBeenCalledWith(volumes));
        expect(niivueMocks.loadOmeZarrVolumes).toHaveBeenCalledWith('https://example.org/sample.zarr', {
            channels: [0],
            levelBudgetBytes: 32 * 1024 * 1024,
        });
    });

    it('preserves mask interpolation and destroys the viewer on unmount', async () => {
        const { unmount } = render(<NiiVueViewer fileUrl="/mask.nii.gz" fileName="mask.nii.gz" isMask />);
        await waitFor(() => expect(niivueMocks.loadVolumes).toHaveBeenCalled());
        expect(niivueMocks.options).toHaveBeenCalledWith(
            expect.objectContaining({ volumeIsNearestInterpolation: true, sliceType: 4, showRender: 1 })
        );
        unmount();
        await waitFor(() => expect(niivueMocks.destroy).toHaveBeenCalledOnce());
    });
});
