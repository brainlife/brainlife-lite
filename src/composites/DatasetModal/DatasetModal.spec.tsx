import { datasetQueries, IDatasetDetail } from '@/domains/dataset/datasetQueries';
import { projectQueries } from '@/domains/project/projectQueries';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProjectsAdminsApiResponse from '../../../tests/Projects/fixtures/projectsAdminsApiResponse';
import DatasetModal from './DatasetModal';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get } }));
vi.mock('@/ui/JSONEditor', () => ({ default: () => null }));

const project = ProjectsAdminsApiResponse.projects[0];
const dataset = {
    _id: 'dataset',
    project,
    meta: { subject: '01' },
    datatype: { _id: 'type', name: 'neuro/anat/t1w', uis: [] },
    datatype_tags: [],
    tags: [],
    desc: '',
    create_date: '2024-01-01',
} as unknown as IDatasetDetail;

vi.stubGlobal(
    'ResizeObserver',
    class {
        observe() {}
        unobserve() {}
        disconnect() {}
    }
);

beforeEach(() => {
    get.mockReset();
    get.mockResolvedValue({ data: null });
});

function renderModal(userId: string | undefined) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
    client.setQueryData(datasetQueries.detail(dataset._id).queryKey, dataset);
    client.setQueryData(projectQueries.detail(project._id).queryKey, project);
    return render(
        <QueryClientProvider client={client}>
            <MemoryRouter initialEntries={[`/projects/${project._id}/data`]}>
                <Routes>
                    <Route
                        path="/projects/:projectId/*"
                        element={
                            <DatasetModal
                                open
                                onClose={vi.fn()}
                                datasetId={dataset._id}
                                userId={userId}
                                token="test-token"
                                refreshJwt={vi.fn()}
                            />
                        }
                    />
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>
    );
}

it('lets a project admin edit the dataset details', async () => {
    renderModal(project.admins[0]);
    expect(await screen.findByPlaceholderText('subject')).toHaveValue('01');
});

it('keeps the details read-only for a user outside the project', async () => {
    renderModal('someone-else');
    expect(await screen.findByRole('tab', { name: 'Details' })).toBeVisible();
    expect(screen.queryByPlaceholderText('subject')).toBeNull();
});
