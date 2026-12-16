import { datasetQueries, IDatasetDetail } from '@/domains/dataset/datasetQueries';
import { IProject } from '@/domains/project/Project.model';
import { projectQueries } from '@/domains/project/projectQueries';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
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

function renderModal(userId: string | undefined, token: string | undefined = 'test-token', data: IDatasetDetail = dataset) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
    client.setQueryData(datasetQueries.detail(dataset._id).queryKey, data);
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
                                token={token}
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

describe('Download menu', () => {
    const stored = { ...dataset, storage: 'dc-store' } as unknown as IDatasetDetail;
    let clicked: string[];

    beforeEach(() => {
        clicked = [];
        vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
            clicked.push(this.href);
        });
    });
    afterEach(() => vi.restoreAllMocks());

    it('puts the token given to the modal into the dataset download link', async () => {
        renderModal('admin', 'fixture-token', stored);
        fireEvent.click(await screen.findByRole('button', { name: 'Download' }));
        fireEvent.click(await screen.findByRole('menuitem', { name: /This Dataset/ }));
        await waitFor(() => expect(clicked).toHaveLength(1));
        expect(new URL(clicked[0]).searchParams.get('at')).toBe('fixture-token');
    });

    it('makes no download request for the dataset when there is no token', async () => {
        renderModal('admin', undefined, stored);
        fireEvent.click(await screen.findByRole('button', { name: 'Download' }));
        const item = await screen.findByRole('menuitem', { name: /This Dataset/ });
        fireEvent.click(item);
        expect(clicked).toHaveLength(0);
    });
});
