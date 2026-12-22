import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { IDataset } from '@/domains/dataset/Dataset.model';
import DatasetViewerPanel from './DatasetViewerPanel';
import { DatasetViewerFrameState } from './useDatasetViewerFrames';

vi.mock('./JsonDatatypeViewer', () => ({ default: () => <div>json viewer</div> }));
vi.mock('./AwsBatchOutputViewer', () => ({ default: () => <div>aws viewer</div> }));
vi.mock('@/ui/NiiVue/NiiVueViewer', () => ({ default: () => <div>niivue viewer</div> }));
vi.mock('@/ui/TiffImageViewer', () => ({ default: () => <div>tiff viewer</div> }));

const sources = {
    directJson: [],
    directAws: {},
    directNiiVue: {},
    directTiff: {},
    path: 'https://viewer.test/',
} as unknown as DatasetViewerFrameState;

function setup(frame: Partial<DatasetViewerFrameState> | undefined) {
    const onFrameLoad = vi.fn();
    render(
        <DatasetViewerPanel
            itemId="d1"
            item={{ _id: 'd1' } as IDataset}
            frame={frame as DatasetViewerFrameState | undefined}
            selectedIndex={0}
            renderedCount={1}
            panelCount={1}
            focusedDatasetId={null}
            isPresentationMode
            isDenseCompareView={false}
            comparisonCode={undefined}
            viewerTitle=""
            onFocusToggle={vi.fn()}
            onFocusToggleRef={vi.fn()}
            onDisplayMenuOpen={vi.fn()}
            onFrameLoad={onFrameLoad}
            onFrameError={vi.fn()}
        />
    );
    return onFrameLoad;
}

it.each([
    ['json viewer', sources],
    ['aws viewer', { ...sources, directJson: undefined }],
    ['niivue viewer', { ...sources, directJson: undefined, directAws: undefined }],
    ['tiff viewer', { directTiff: sources.directTiff, path: sources.path }],
])('shows the %s ahead of the later sources', (viewerText, frame) => {
    setup(frame);
    expect(screen.getAllByText(/viewer$/).map((element) => element.textContent)).toEqual([viewerText]);
    expect(screen.queryByTitle(/Dataset Viewer/)).not.toBeInTheDocument();
});

it('falls back to an iframe for a viewer path', () => {
    const onFrameLoad = setup({ path: sources.path });
    const iframe = screen.getByTitle('Dataset Viewer - d1');
    expect(iframe).toHaveAttribute('src', 'https://viewer.test/');
    fireEvent.load(iframe);
    expect(onFrameLoad).toHaveBeenCalledWith('d1');
});

it.each([undefined, { path: '' }])('shows no viewer for the frame %o', (frame) => {
    setup(frame);
    expect(screen.queryByText(/viewer$/)).not.toBeInTheDocument();
    expect(document.querySelector('iframe')).toBeNull();
});
