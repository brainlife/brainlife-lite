import { IDatasetDetail } from '@/domains/dataset/datasetQueries';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import ProjectsAdminsApiResponse from '../../../tests/Projects/fixtures/projectsAdminsApiResponse';
import DatasetModalDetails from './DatasetModalDetails';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get } }));

const anatDataset = {
    _id: 'dataset',
    project: ProjectsAdminsApiResponse.projects[0],
    datatype: { _id: '58c33bcee13a50849b25879a', uis: [] },
    prov: {
        task: { _id: 'anat-validator', service: 'brainlife/validator-neuro-anat', follow_task_id: 'app' },
        output_id: 't1',
    },
} as unknown as IDatasetDetail;

beforeEach(() => {
    get.mockReset();
    get.mockImplementation(async (url: string) => ({
        data: url.includes('dataset/product/') ? { product: { brainlife: [] } } : null,
    }));
});

function renderDetails({ canEdit, token }: { canEdit: boolean; token: string | undefined }) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return render(
        <QueryClientProvider client={client}>
            <DatasetModalDetails
                dataset={anatDataset}
                canEdit={canEdit}
                token={token}
                annotations={[]}
                subject="01"
                session=""
                description=""
                onChangeSubject={vi.fn()}
                onChangeSession={vi.fn()}
                onChangeDescription={vi.fn()}
                onChangeAnnotations={vi.fn()}
            />
        </QueryClientProvider>
    );
}

it('shows editable subject and annotation fields when the user can edit', () => {
    renderDetails({ canEdit: true, token: 'test-token' });
    expect(screen.getByPlaceholderText('subject')).toHaveValue('01');
    expect(screen.getByText('Annotations')).toBeVisible();
});

it('hides the edit fields when the user cannot edit', () => {
    renderDetails({ canEdit: false, token: 'test-token' });
    expect(screen.queryByPlaceholderText('subject')).toBeNull();
    expect(screen.queryByText('Annotations')).toBeNull();
});

it('passes its token to the validation images', async () => {
    renderDetails({ canEdit: false, token: 'test-token' });
    expect(await screen.findByAltText('axial')).toHaveAttribute('src', expect.stringContaining('?at=test-token'));
});
