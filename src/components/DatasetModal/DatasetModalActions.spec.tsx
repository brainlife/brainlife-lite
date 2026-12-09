import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import DatasetModalActions from './DatasetModalActions';

vi.mock('react-router-dom', () => ({ useParams: () => ({ projectId: 'project' }) }));
vi.mock('@/hooks/useDownloadAccess', () => ({ default: () => ({ canDownload: true }) }));
vi.mock('@/hooks/useDeleteDatasets', () => ({ default: () => ({ mutate: vi.fn(), isPending: false }) }));
vi.mock('@/components/DatasetDownload/DownloadDatasetsModal', () => ({
    default: ({ datasetIds }: { datasetIds: string[] }) => <div>Download modal for {datasetIds.join(',')}</div>,
}));
vi.mock('@/components/VisualizeDatatypeButton', () => ({ default: () => null }));
vi.mock('@/components/CopyDatasetsToProjectButton', () => ({ default: () => null }));
vi.mock('@/components/ConfirmationDialog', () => ({ default: () => null }));
vi.mock('@/features/ProjectData/components/DataTableActionAddToProcessDialog', () => ({ default: () => null }));
afterEach(cleanup);

it('keeps the download modal open after the download menu closes', () => {
    render(
        <DatasetModalActions
            dataset={{ _id: 'abc' } as never}
            availableDatasets={[]}
            canDelete={false}
            onDeleted={vi.fn()}
        />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Download' }));
    fireEvent.click(screen.getByRole('menuitem', { name: /This Dataset/ }));
    expect(screen.getByText('Download modal for abc')).toBeInTheDocument();
});
