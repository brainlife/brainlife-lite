import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import NiiVueViewer from './NiiVueViewer';

const niivueMocks = vi.hoisted(() => ({
    addMeshFromUrl: vi.fn(),
    attachToCanvas: vi.fn(),
    loadVolumes: vi.fn(),
    removeMesh: vi.fn(),
    resizeListener: vi.fn(),
    setSliceType: vi.fn(),
}));

vi.mock('@niivue/niivue', () => ({
    Niivue: class {
        addMeshFromUrl = niivueMocks.addMeshFromUrl;
        attachToCanvas = niivueMocks.attachToCanvas;
        loadVolumes = niivueMocks.loadVolumes;
        removeMesh = niivueMocks.removeMesh;
        resizeListener = niivueMocks.resizeListener;
        setSliceType = niivueMocks.setSliceType;
        sliceTypeMultiplanar = 3;
    },
}));

describe('NiiVueViewer tract selection', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        niivueMocks.attachToCanvas.mockResolvedValue(undefined);
        niivueMocks.addMeshFromUrl.mockImplementation(async ({ url }: { url: string }) => ({ id: url }));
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

        await waitFor(() => expect(niivueMocks.addMeshFromUrl).toHaveBeenCalledTimes(1));
        expect(niivueMocks.addMeshFromUrl).toHaveBeenLastCalledWith(
            expect.objectContaining({ url: '/tracts/left.tck' })
        );
        expect(screen.getByRole('checkbox', { name: 'left.tck' })).toBeChecked();
        expect(screen.getByRole('checkbox', { name: 'right.tck' })).not.toBeChecked();

        fireEvent.click(screen.getByRole('checkbox', { name: 'right.tck' }));

        await waitFor(() => expect(niivueMocks.addMeshFromUrl).toHaveBeenCalledTimes(2));
        expect(niivueMocks.addMeshFromUrl).toHaveBeenLastCalledWith(
            expect.objectContaining({ url: '/tracts/right.tck' })
        );

        fireEvent.click(screen.getByRole('checkbox', { name: 'left.tck' }));
        expect(niivueMocks.removeMesh).toHaveBeenCalledWith({ id: '/tracts/left.tck' });
    });
});
