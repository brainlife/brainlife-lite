import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import AddDataModal from './AddDataModal';

let projectHasDataQuery: { data?: boolean; isLoading: boolean; isRefetching: boolean };

vi.mock('@tanstack/react-query', () => ({ useQuery: () => projectHasDataQuery }));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar: vi.fn() }) }));
vi.mock('@/domains/dataset/datasetQueries', () => ({ datasetQueries: { project: { hasOne: () => ({}) } } }));
vi.mock('@/domains/dataset/useStageData', () => ({ default: () => ({ mutateAsync: vi.fn(), isPending: false }) }));
vi.mock('@/domains/instance/DataTableActionAddToProcessDialog', () => ({ default: () => null }));
vi.mock('@/composites/DatasetModal/DatasetModal', () => ({ default: () => <div>dataset modal</div> }));
vi.mock('@/composites/DataTable/DataTable', () => ({ default: () => <div>data table</div> }));
vi.mock('@/ui/TableSkeleton', () => ({ default: () => <div>table skeleton</div> }));

afterEach(cleanup);

const renderModal = (query: typeof projectHasDataQuery) => {
    projectHasDataQuery = query;
    render(
        <MemoryRouter initialEntries={['/projects/p1']}>
            <Routes>
                <Route
                    path="/projects/:projectId"
                    element={
                        <AddDataModal
                            instanceId="i1"
                            isOpen
                            onClose={vi.fn()}
                            userId="u1"
                            token="t"
                            refreshJwt={vi.fn()}
                        />
                    }
                />
            </Routes>
        </MemoryRouter>
    );
};

it.each([
    ['loading', { isLoading: true, isRefetching: false }],
    ['refetching', { data: true, isLoading: false, isRefetching: true }],
])('shows only the skeleton while %s', (_, query) => {
    renderModal(query);
    expect(screen.getByText('table skeleton')).toBeInTheDocument();
    expect(screen.queryByText('data table')).toBeNull();
    expect(screen.queryByRole('link', { name: 'Click here to import data' })).toBeNull();
});

it('shows the data table when the project has data', () => {
    renderModal({ data: true, isLoading: false, isRefetching: false });
    expect(screen.getByText('data table')).toBeInTheDocument();
    expect(screen.getByText('dataset modal')).toBeInTheDocument();
    expect(screen.queryByText('table skeleton')).toBeNull();
    expect(screen.queryByRole('link', { name: 'Click here to import data' })).toBeNull();
});

it('links to the import page when the project has no data', () => {
    renderModal({ data: false, isLoading: false, isRefetching: false });
    expect(screen.getByRole('link', { name: 'Click here to import data' })).toHaveAttribute(
        'href',
        '/projects/p1/workflow/data'
    );
    expect(screen.queryByText('data table')).toBeNull();
    expect(screen.queryByText('table skeleton')).toBeNull();
});
