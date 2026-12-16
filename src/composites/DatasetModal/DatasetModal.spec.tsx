import { datasetQueries, IDatasetDetail } from '@/domains/dataset/datasetQueries';
import { IProject } from '@/domains/project/Project.model';
import { projectQueries } from '@/domains/project/projectQueries';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import DatasetModal from './DatasetModal';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get } }));
vi.mock('@/ui/JSONEditor', () => ({ default: () => null }));

const project = { _id: 'project', admins: ['admin'], members: ['admin'], guests: [] } as unknown as IProject;
const dataset = {
    _id: 'dataset',
    project,
    meta: { subject: '01' },
    datatype: { _id: '58c33bcee13a50849b25879a', name: 'neuro/anat/t1w', uis: [] },
    prov: {
        task: { _id: 'anat-validator', service: 'brainlife/validator-neuro-anat', follow_task_id: 'app' },
        output_id: 't1',
    },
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
    get.mockImplementation(async (url: string) => {
        if (url.includes('dataset/product/')) return { data: { product: { brainlife: [] } } };
        if (url.endsWith('dataset')) return { data: { count: 1, datasets: [dataset] } };
        return { data: null };
    });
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
    renderModal('admin');
    expect(await screen.findByPlaceholderText('subject')).toHaveValue('01');
});

it('passes its token to the validation images in the details tab', async () => {
    renderModal('admin');
    expect(await screen.findByAltText('axial')).toHaveAttribute('src', expect.stringContaining('?at=test-token'));
});

it('keeps the details read-only for a user outside the project', async () => {
    renderModal('someone-else');
    expect(await screen.findByRole('tab', { name: 'Details' })).toBeVisible();
    expect(screen.queryByPlaceholderText('subject')).toBeNull();
});
