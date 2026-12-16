import { act, render, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useNiiVueViewer } from './useNiiVueViewer';

const niivueMocks = vi.hoisted(() => ({
    addMesh: vi.fn(),
    attachToCanvas: vi.fn(),
    loadVolumes: vi.fn(),
    removeMesh: vi.fn(),
    resize: vi.fn(),
    destroy: vi.fn(),
}));

vi.mock('@niivue/niivue', () => ({
    loadOmeZarrVolumes: vi.fn(),
    SLICE_TYPE: { MULTIPLANAR: 3, RENDER: 4 },
    SHOW_RENDER: { ALWAYS: 1, NEVER: 0 },
    NiiVue: class {
        meshes: { url: string }[] = [];
        showRender = 1;
        sliceType = 4;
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

const emptySources: never[] = [];
const baseParams = {
    fileUrl: '/volume.nii',
    fileName: 'volume.nii',
    isMask: false,
    isCsd: false,
    isOmeZarr: false,
    inputMeshSources: emptySources,
    meshCollectionLabel: 'Tracts',
};

type ViewerState = ReturnType<typeof useNiiVueViewer>;

function renderViewerHook(params: Parameters<typeof useNiiVueViewer>[0]) {
    const result = { current: undefined as unknown as ViewerState };
    const Harness = () => {
        result.current = useNiiVueViewer(params);
        return <div ref={result.current.canvasHostRef} />;
    };
    render(<Harness />);
    return { result };
}

describe('useNiiVueViewer', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        niivueMocks.attachToCanvas.mockResolvedValue(undefined);
    });

    it('stops loading once the volume is attached and loaded', async () => {
        const { result } = renderViewerHook(baseParams);
        expect(result.current.loading).toBe(true);
        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(niivueMocks.loadVolumes).toHaveBeenCalledWith([{ url: '/volume.nii', name: 'volume.nii' }]);
    });

    it('reports the error message when loading fails', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        niivueMocks.loadVolumes.mockRejectedValueOnce(new Error('boom'));
        const { result } = renderViewerHook(baseParams);
        await waitFor(() => expect(result.current.error).toBe('boom'));
        expect(result.current.loading).toBe(false);
    });

    it('updates the view mode and resizes the viewer', async () => {
        const { result } = renderViewerHook(baseParams);
        await waitFor(() => expect(result.current.loading).toBe(false));
        act(() => result.current.handleViewChange('slices'));
        expect(result.current.viewMode).toBe('slices');
        expect(niivueMocks.resize).toHaveBeenCalled();
    });

    it('loads the first tract, then clears the selection', async () => {
        niivueMocks.addMesh.mockResolvedValue(undefined);
        const inputMeshSources = [
            { url: '/a.tck', name: 'a.tck', size: 1024 },
            { url: '/b.tck', name: 'b.tck', size: 2048 },
        ];
        const { result } = renderViewerHook({ ...baseParams, inputMeshSources });
        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(result.current.selectedMeshUrls).toEqual(['/a.tck']);
        expect(result.current.selectedMeshBytes).toBe(1024);
        act(() => result.current.handleMeshesClear());
        expect(result.current.selectedMeshUrls).toEqual([]);
        expect(niivueMocks.removeMesh).toHaveBeenCalledWith(0);
    });
});
