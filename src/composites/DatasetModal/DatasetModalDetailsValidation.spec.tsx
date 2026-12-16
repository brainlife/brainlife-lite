import { IDatasetDetail } from '@/domains/dataset/datasetQueries';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import ProjectsAdminsApiResponse from '../../../tests/Projects/fixtures/projectsAdminsApiResponse';
import DatasetModalDetails from './DatasetModalDetails';
import DatasetModalDetailsValidation from './DatasetModalDetailsValidation';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get } }));
vi.mock('@/ui/Plotly', () => ({ default: () => <div role="img" aria-label="Rendered plot" /> }));

const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAAAAAA6fptVAAAACklEQVR4nGP4DwABAQEAsTj2FAAAAABJRU5ErkJggg==';
const preview = {
    type: 'image/png',
    name: 'Mask preview',
    desc: 'Voxel-axis slices through the mask.',
    base64: png,
};
const dataset: Pick<IDatasetDetail, '_id' | 'datatype' | 'prov'> = {
    _id: 'dataset',
    datatype: { _id: 'mask-type', uis: [] },
    prov: { task: { _id: 'validator', service: 'brainlife/validator-neuro-mask' }, output_id: 'mask' },
};

beforeEach(() => {
    get.mockReset();
});

function renderDataset(element = <DatasetModalDetailsValidation dataset={dataset} token="test-token" />) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return render(element, {
        wrapper: ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>,
    });
}

it('shows an archived validator preview first and keeps inherited images, plots and alerts available', async () => {
    get.mockResolvedValueOnce({
        data: {
            product: {
                brainlife: [
                    { type: 'plotly', name: 'App chart', data: [], _follow: true },
                    { ...preview, name: 'App QA', desc: 'App image', _follow: true },
                    { type: 'info', msg: 'App message', _follow: true },
                    preview,
                ],
                warnings: ['Check the orientation'],
                errors: ['Unrecognized metadata'],
            },
        },
    });

    renderDataset();
    const image = await screen.findByRole('img', { name: 'Mask preview' });
    expect(image).toHaveAttribute('src', 'data:image/png;base64,' + png);
    expect(screen.getByText(preview.desc)).toBeVisible();
    expect(screen.getByRole('link', { name: 'Mask preview' })).toHaveAttribute('download', 'image.png');
    expect(screen.getByText('Warning: Check the orientation')).toBeVisible();
    expect(screen.getByText('App message')).toBeVisible();
    expect(screen.getByText('Error: Unrecognized metadata')).toBeVisible();
    expect(screen.queryByText(/No validation visualization/)).toBeNull();

    fireEvent.click(screen.getByRole('tab', { name: 'App chart' }));
    expect(screen.getByRole('img', { name: 'Rendered plot' })).toBeVisible();
    fireEvent.click(screen.getByRole('tab', { name: 'App QA' }));
    expect(screen.getByRole('img', { name: 'App QA' })).toBeVisible();
    expect(screen.getByText('App image')).toBeVisible();
    expect(get).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('dataset/product/dataset'));
});

it('uses the validator task product when an older dataset has no saved product and resets the tab for a new dataset', async () => {
    get.mockResolvedValueOnce({ data: { product: null } })
        .mockResolvedValueOnce({
            data: [{ product: { brainlife: [preview, { ...preview, name: 'Second preview' }] } }],
        })
        .mockResolvedValueOnce({ data: { product: { brainlife: [{ ...preview, name: 'Parcellation preview' }] } } });

    const { rerender } = renderDataset();
    fireEvent.click(await screen.findByRole('tab', { name: 'Second preview' }));
    expect(screen.getByRole('img', { name: 'Second preview' })).toBeVisible();
    expect(get).toHaveBeenCalledWith(expect.stringContaining('task/product/'), { params: { ids: ['validator'] } });

    rerender(<DatasetModalDetailsValidation dataset={{ ...dataset, _id: 'another-dataset' }} token="test-token" />);
    expect(await screen.findByRole('img', { name: 'Parcellation preview' })).toBeVisible();
    expect(screen.queryByRole('tab', { name: 'Second preview' })).toBeNull();
});

it.each([
    ['uploaded mask', { _id: 'mask-validator', service: 'brainlife/validator-neuro-mask' }, 'Validation Result'],
    [
        'pipeline parcellation',
        { _id: 'catalog-validator', service: 'brainlife/validator-catalog', follow_task_id: 'app' },
        'Validation Result',
    ],
    ['cached app output', { _id: 'app', service: 'example/processor' }, 'Product'],
    ['legacy object without a task snapshot', undefined, 'Product'],
] as const)('shows a saved image in the full dataset details for %s', async (_label, task, heading) => {
    get.mockImplementation(async (url: string) => ({
        data: url.includes('dataset/product/') ? { product: { brainlife: [preview] } } : null,
    }));
    renderDataset(
        <DatasetModalDetails
            dataset={{
                ...dataset,
                project: ProjectsAdminsApiResponse.projects[0],
                prov: { task, output_id: 'output' },
            }}
            canEdit={false}
            token="test-token"
            annotations={[]}
            subject=""
            session=""
            description=""
            onChangeSubject={vi.fn()}
            onChangeSession={vi.fn()}
            onChangeDescription={vi.fn()}
            onChangeAnnotations={vi.fn()}
        />
    );
    expect(await screen.findByRole('img', { name: 'Mask preview' })).toBeVisible();
    expect(screen.getByRole('button', { name: heading })).toBeVisible();
});

it('keeps file-backed anatomical slices alongside an embedded product', async () => {
    get.mockResolvedValueOnce({ data: { product: { brainlife: [preview] } } });
    renderDataset(
        <DatasetModalDetailsValidation
            dataset={{
                ...dataset,
                datatype: { _id: '58c33bcee13a50849b25879a', uis: [] },
                prov: {
                    task: { _id: 'anat-validator', service: 'brainlife/validator-neuro-anat', follow_task_id: 'app' },
                    output_id: 't1',
                },
            }}
            token="test-token"
        />
    );
    expect(await screen.findByRole('img', { name: 'Mask preview' })).toBeVisible();
    for (const [label, filename] of [
        ['sagittal', 'x.png'],
        ['coronal', 'y.png'],
        ['axial', 'z.png'],
    ]) {
        const slice = screen.getByAltText(label);
        expect(slice).toHaveAttribute(
            'src',
            `${import.meta.env.VITE_WAREHOUSE_API_URL}secondary/anat-validator/t1/secondary/${filename}?at=test-token`
        );
        fireEvent.load(slice);
        expect(slice).toBeVisible();
    }
    expect(get).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('dataset/product/dataset'));
});
