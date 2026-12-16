import { act, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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

    afterEach(() => {
        vi.restoreAllMocks();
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

    describe('tract loading', () => {
        const twoTracts = [
            { url: '/a.tck', name: 'a.tck' },
            { url: '/b.tck', name: 'b.tck' },
        ];
        const renderTracts = async (inputMeshSources = twoTracts) => {
            niivueMocks.addMesh.mockResolvedValue(undefined);
            const view = renderViewerHook({ ...baseParams, inputMeshSources });
            await waitFor(() => expect(view.result.current.loading).toBe(false));
            return view.result;
        };

        it('rolls back the selection on a load error and allows a retry', async () => {
            vi.spyOn(console, 'error').mockImplementation(() => undefined);
            const result = await renderTracts();
            niivueMocks.addMesh.mockRejectedValueOnce(new Error('network'));
            await act(() => result.current.handleMeshLoad(result.current.meshSources[1]));
            expect(result.current.meshError).toBe('Failed to load b.tck');
            expect(result.current.selectedMeshUrls).toEqual(['/a.tck']);
            expect(result.current.loadingMeshUrls).toEqual([]);
            await act(() => result.current.handleMeshLoad(result.current.meshSources[1]));
            expect(niivueMocks.addMesh).toHaveBeenCalledTimes(3);
            expect(result.current.meshError).toBeNull();
            expect(result.current.selectedMeshUrls).toEqual(['/a.tck', '/b.tck']);
        });

        it('loads the same tract only once, in flight or after it finished', async () => {
            const result = await renderTracts();
            const second = result.current.meshSources[1];
            await act(async () => {
                await Promise.all([result.current.handleMeshLoad(second), result.current.handleMeshLoad(second)]);
            });
            expect(niivueMocks.addMesh).toHaveBeenCalledTimes(2);
            await act(() => result.current.handleMeshLoad(second));
            expect(niivueMocks.addMesh).toHaveBeenCalledTimes(2);
        });

        it('loads a tract again after it was unloaded', async () => {
            const result = await renderTracts();
            const second = result.current.meshSources[1];
            await act(() => result.current.handleMeshLoad(second));
            act(() => result.current.handleMeshUnload(second));
            expect(result.current.selectedMeshUrls).toEqual(['/a.tck']);
            await act(() => result.current.handleMeshLoad(second));
            expect(niivueMocks.addMesh).toHaveBeenCalledTimes(3);
        });

        it('asks before loading more than ten tracts and loads none when declined', async () => {
            const many = Array.from({ length: 11 }, (_, index) => ({ url: `/t${index}.tck`, name: `t${index}.tck` }));
            const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
            const result = await renderTracts(many);
            await act(() => result.current.handleAllMeshesLoad());
            expect(confirm).toHaveBeenCalledWith(expect.stringContaining('Load all 11 tracts?'));
            expect(niivueMocks.addMesh).toHaveBeenCalledTimes(1);
            confirm.mockReturnValue(true);
            await act(() => result.current.handleAllMeshesLoad());
            expect(niivueMocks.addMesh).toHaveBeenCalledTimes(11);
        });
    });
});
