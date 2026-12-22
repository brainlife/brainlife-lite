import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import DatasetViewerDialog from './DatasetViewerDialog';
import { DatasetViewer } from './useDatasetViewer';

vi.mock('./JsonDatatypeViewer', () => ({ default: () => <div>json viewer</div> }));
vi.mock('./AwsBatchOutputViewer', () => ({ default: () => <div>aws viewer</div> }));
vi.mock('./DatasetViewerPanel', () => ({ default: () => <div>panel viewer</div> }));
vi.mock('./DatasetViewerDialogHeader', () => ({ default: () => null }));
vi.mock('@/ui/NiiVue/NiiVueViewer', () => ({ default: () => <div>niivue viewer</div> }));

const direct = { directJson: [], directTaskNiiVue: {}, directAws: { taskId: 't1' } };
const selected = {
    selectedDataset: { _id: 'd1' },
    renderedDatasetIds: ['d1', 'missing'],
    compatibleDatasetById: new Map([['d1', { _id: 'd1' }]]),
    viewerFrames: {},
    selectedDatasetIds: ['d1'],
    comparisonCodesByDatasetId: {},
    panelGridTemplate: {},
};

function setup(viewer: object, path = 'https://viewer.test/') {
    render(
        <DatasetViewerDialog viewer={{ viewerModal: { isOpen: true, title: '', path }, ...viewer } as DatasetViewer} />
    );
}

it.each([
    ['panel viewer', { ...direct, ...selected }],
    ['json viewer', direct],
    ['niivue viewer', { ...direct, directJson: undefined }],
    ['aws viewer', { directAws: direct.directAws }],
])('shows the %s ahead of the later sources', (viewerText, viewer) => {
    setup(viewer);
    expect(screen.getAllByText(/viewer$/).map((element) => element.textContent)).toEqual([viewerText]);
    expect(document.querySelector('iframe')).toBeNull();
});

it('shows the BossDB overlay instead of the panels', () => {
    setup({ ...direct, ...selected, bossDBOverlayPath: 'https://bossdb.test/' });
    expect(screen.getByTitle('Neuroglancer - BossDB overlay')).toHaveAttribute('src', 'https://bossdb.test/');
    expect(screen.queryByText(/viewer$/)).not.toBeInTheDocument();
});

it('ignores a BossDB overlay without a selected dataset and opens the modal path', () => {
    setup({ bossDBOverlayPath: 'https://bossdb.test/' });
    expect(screen.getByTitle('Dataset Viewer')).toHaveAttribute('src', 'https://viewer.test/');
});

it('shows nothing without a source', () => {
    setup({}, '');
    expect(document.querySelector('iframe')).toBeNull();
    expect(screen.queryByText(/viewer$/)).not.toBeInTheDocument();
});

it.each([
    [{ isPresentationMode: true, isDenseCompareView: true }, '2px'],
    [{ isPresentationMode: false, isDenseCompareView: true }, '4px'],
    [{ isPresentationMode: false, isDenseCompareView: false }, '8px'],
])('spaces the panels for %o', (mode, spacing) => {
    setup({ ...selected, ...mode });
    expect(screen.getByText('panel viewer').parentElement).toHaveStyle({ gap: spacing, padding: spacing });
});
