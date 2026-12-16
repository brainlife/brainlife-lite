import { dataset, mocks } from './VisualizeDatatypeButton.testSetup';
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ITask } from '@/domains/instance/Instance.model';
import useDatasetViewer from './useDatasetViewer';

const htmlOption = { _id: 'html', ui: 'html', name: 'HTML Viewer' };

describe('useDatasetViewer', () => {
    it('lists the datatype viewers and opens the menu from the trigger', () => {
        const { result } = renderHook(() => useDatasetViewer({ dataset }));
        const anchor = document.createElement('button');

        expect(result.current.visualizerOptions.map((option) => option.ui)).toEqual(['raw', 'html']);
        act(() => result.current.handleVisualizeButtonClick(anchor));

        expect(result.current.visualizerMenuAnchorEl).toBe(anchor);
    });

    it('uses a controlled menu anchor and reports menu close', () => {
        const onMenuClose = vi.fn();
        const anchor = document.createElement('button');
        const { result } = renderHook(() => useDatasetViewer({ dataset, menuAnchorEl: anchor, onMenuClose }));

        act(() => result.current.closeVisualizerMenu());

        expect(result.current.visualizerMenuAnchorEl).toBe(anchor);
        expect(onMenuClose).toHaveBeenCalled();
    });

    it('opens a dataset in a panel frame and resets everything on close', async () => {
        mocks.findStaged.mockResolvedValue({
            _id: 'stage',
            aws_job_id: 'job',
            config: { _outputs: [{ dataset_id: 'dataset', subdir: 'dataset', files: {} }] },
        });
        const { result } = renderHook(() => useDatasetViewer({ dataset }));

        act(() => result.current.handleVisualizerOptionClick(htmlOption));

        await waitFor(() => expect(result.current.viewerFrames.dataset?.directAws).toBeDefined());
        expect(result.current.viewerModal).toMatchObject({ isOpen: true, title: 'HTML Viewer' });
        expect(result.current.selectedDatasetIds).toEqual(['dataset']);
        expect(result.current.renderedDatasetIds).toEqual(['dataset']);
        expect(result.current.panelCount).toBe(1);

        act(() => result.current.closeViewerModal());

        expect(result.current.viewerModal).toEqual({ isOpen: false, path: '', title: '' });
        expect(result.current.viewerFrames).toEqual({});
    });

    it('opens a run output in the modal from its refreshed task', async () => {
        mocks.findTasks.mockResolvedValue([{ _id: 'task' }]);
        const runConfigs = { task: { _id: 'task' } as ITask, output: { id: 'out', subdir: 'out' } as never };
        const { result } = renderHook(() => useDatasetViewer({ runConfigs, openInModal: true }));

        act(() => result.current.handleVisualizerOptionClick(htmlOption));

        await waitFor(() => expect(result.current.viewerModal.path).toContain('/view/task/html/'));
        expect(mocks.findTasks).toHaveBeenCalledWith({ find: { _id: 'task' }, limit: 1 });
        expect(result.current.selectedDataset).toBeUndefined();
        expect(result.current.viewerIsLoading).toBe(true);

        act(() => result.current.handleModalFrameError());

        expect(result.current.viewerIsLoading).toBe(false);
        expect(result.current.viewerError).toBe(
            'Viewer failed to load (HTML Viewer). Try again or open in a new window.'
        );
    });

    it('shows an error in the modal when a run has no output', async () => {
        const { result } = renderHook(() => useDatasetViewer({ runConfigs: { task: { _id: 'task' } as ITask } }));

        act(() => result.current.handleVisualizerOptionClick(htmlOption));

        await waitFor(() =>
            expect(result.current.viewerError).toBe('Tried to open visualizer with runConfigs but none found')
        );
        expect(result.current.viewerModal.isOpen).toBe(true);
    });

    it('ignores backdrop clicks and closes on escape', async () => {
        mocks.findStaged.mockResolvedValue({
            _id: 'stage',
            aws_job_id: 'job',
            config: { _outputs: [{ dataset_id: 'dataset', subdir: 'dataset', files: {} }] },
        });
        const { result } = renderHook(() => useDatasetViewer({ dataset }));
        act(() => result.current.handleVisualizerOptionClick(htmlOption));
        await waitFor(() => expect(result.current.viewerModal.isOpen).toBe(true));

        act(() => result.current.handleViewerModalClose({}, 'backdropClick'));
        expect(result.current.viewerModal.isOpen).toBe(true);

        act(() => result.current.handleViewerModalClose({}, 'escapeKeyDown'));
        expect(result.current.viewerModal.isOpen).toBe(false);
    });

    it('toggles the comparison sidebar and presentation mode', () => {
        const { result } = renderHook(() => useDatasetViewer({ dataset }));

        act(() => result.current.handleSidebarToggle());
        act(() => result.current.handlePresentationModeToggle());

        expect(result.current.showSidebar).toBe(false);
        expect(result.current.isPresentationMode).toBe(true);
    });
});
