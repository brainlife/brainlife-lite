import { fireEvent, render, screen, cleanup } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import DataTableHeaderActions from './DataTableHeaderActions';
import type { DataTableInstance, DataTableRowInstance } from '../hooks/useDataTableState';

vi.mock('@/hooks/datatypeQueries', () => ({ datatypeQueries: { datatypeMap: () => ({}) } }));
vi.mock('@tanstack/react-query', () => ({
    useQuery: () => ({
        data: new Map(
            ['dwi', 'anat/t1w', 'tensor', 'mask', 'track/tck', 'tcks', 'neuro/tcks', 'csd', 'neuro/csd'].map((name) => [
                name,
                { datatype: { name } },
            ])
        ),
    }),
}));
vi.mock('react-router-dom', () => ({ useParams: () => ({ projectId: 'project' }) }));
vi.mock('@/hooks/useDeleteDatasets', () => ({ default: () => ({ mutate: vi.fn(), isPending: false }) }));
vi.mock('@/hooks/useProjectPrivileges', () => ({
    default: () => ({ canEdit: true, isLoading: false }),
}));
vi.mock('@/components/ConfirmationDialog', () => ({ default: () => null }));
vi.mock('@/components/CopyDatasetsToProjectButton', () => ({ default: () => null }));
vi.mock('./DataTableActionAddToProcessDialog', () => ({ default: () => null }));
vi.mock('@/features/CompatibleViewer/CompatibleViewerDialog', () => ({
    default: ({ viewer }: { viewer: string }) => <div>Selected viewer: {viewer}</div>,
}));
const downloadAccess = vi.hoisted(() => ({
    value: { canDownload: true } as { canDownload: boolean; disabledReason?: string },
}));
vi.mock('@/hooks/useDownloadAccess', () => ({ default: () => downloadAccess.value }));
vi.mock('@/components/DatasetDownload/DownloadDatasetsModal', () => ({
    default: ({ datasetIds }: { datasetIds: string[] }) => <div>Download modal for {datasetIds.join(',')}</div>,
}));
afterEach(() => {
    cleanup();
    downloadAccess.value = { canDownload: true };
});
function show(types: string[]) {
    const selectedItems = types.map((datatype, index) => ({
        getIsGrouped: () => false,
        original: { _id: String(index), datatype, meta: { subject: '01' } },
    })) as DataTableRowInstance[];
    render(
        <DataTableHeaderActions
            selectedItems={selectedItems}
            table={{ resetRowSelection: vi.fn() } as unknown as DataTableInstance}
        />
    );
}
it('offers both viewers for anatomy plus tensor and opens the selected modal', () => {
    show(['anat/t1w', 'tensor']);
    fireEvent.click(screen.getByRole('button', { name: 'Visualize together' }));
    expect(screen.getByRole('menuitem', { name: 'MrView' })).not.toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(screen.getByRole('menuitem', { name: 'ITK-SNAP' }));
    expect(screen.getByText('Selected viewer: itksnap')).toBeInTheDocument();
});
it('offers ITK-SNAP for masks and disables the incompatible MrView option', () => {
    show(['anat/t1w', 'mask']);
    fireEvent.click(screen.getByRole('button', { name: 'Visualize together' }));
    expect(screen.getByRole('menuitem', { name: 'MrView' })).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(screen.getByRole('menuitem', { name: 'ITK-SNAP' }));
    expect(screen.getByText('Selected viewer: itksnap')).toBeInTheDocument();
});
it.each(['track/tck', 'tcks', 'neuro/tcks', 'csd', 'neuro/csd'])('keeps %s combinations in MrView', (type) => {
    show(['anat/t1w', type, 'tensor']);
    fireEvent.click(screen.getByRole('button', { name: 'Visualize together' }));
    expect(screen.getByRole('menuitem', { name: 'ITK-SNAP' })).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(screen.getByRole('menuitem', { name: 'MrView' }));
    expect(screen.getByText('Selected viewer: mrview')).toBeInTheDocument();
});

it.each([
    ['dwi', 'anat/t1w'],
    ['dwi', 'tensor'],
])('offers both viewers for %s + %s', (...types) => {
    show(types);
    fireEvent.click(screen.getByRole('button', { name: 'Visualize together' }));
    for (const name of ['MrView', 'ITK-SNAP'])
        expect(screen.getByRole('menuitem', { name })).not.toHaveAttribute('aria-disabled', 'true');
});
it('offers only ITK-SNAP for DWI and mask', () => {
    show(['dwi', 'mask']);
    fireEvent.click(screen.getByRole('button', { name: 'Visualize together' }));
    expect(screen.getByRole('menuitem', { name: 'MrView' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('menuitem', { name: 'ITK-SNAP' })).not.toHaveAttribute('aria-disabled', 'true');
});

it.each([
    ['anat/t1w', 'csd'],
    ['tensor', 'neuro/csd'],
])('offers MrView for %s + %s', (...types) => {
    show(types);
    fireEvent.click(screen.getByRole('button', { name: 'Visualize together' }));
    expect(screen.getByRole('menuitem', { name: 'MrView' })).not.toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('menuitem', { name: 'ITK-SNAP' })).toHaveAttribute('aria-disabled', 'true');
});

it.each([
    [['dwi'], '0'],
    [['dwi', 'mask'], '0,1'],
])('opens the download modal for the selected datasets %j', (types, ids) => {
    show(types);
    fireEvent.click(screen.getByRole('button', { name: `Download (${types.length})` }));
    expect(screen.getByText(`Download modal for ${ids}`)).toBeInTheDocument();
});
it('disables Download with the reason when the user cannot download', () => {
    downloadAccess.value = { canDownload: false, disabledReason: 'Log in to download' };
    show(['dwi']);
    expect(screen.getByRole('button', { name: 'Download (1)' })).toBeDisabled();
});
