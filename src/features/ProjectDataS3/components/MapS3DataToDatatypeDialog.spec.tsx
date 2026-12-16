import { IDataType } from '@/domains/datatype/Datatype.model';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import type { S3Item } from '../s3.helpers';
import MapS3DataToDatatypeDialog from './MapS3DataToDatatypeDialog';

const { inspectSelection, registerDatasets } = vi.hoisted(() => ({
    inspectSelection: vi.fn(),
    registerDatasets: vi.fn(),
}));
vi.mock('@/domains/taskFile/useInspectS3Selection', () => ({
    default: () => ({ mutateAsync: inspectSelection, isPending: false }),
}));
vi.mock('@/domains/dataset/useRegisterS3VirtualDatasets', () => ({
    default: () => ({ mutateAsync: registerDatasets, isPending: false }),
}));

const anatomy: IDataType = {
    _id: 'anat',
    name: 'neuro/anat',
    files: [
        { id: 't1', filename: 't1.nii.gz', required: true, desc: 'T1 image' },
        { id: 'mask', ext: 'png', required: false },
    ],
};
vi.mock('@/domains/datatype/SelectDatatype', () => ({
    default: ({ value, onChange }: { value?: IDataType; onChange: (next: IDataType) => void }) => (
        <button onClick={() => onChange(anatomy)}>{value?.name ?? 'pick datatype'}</button>
    ),
}));

const items: S3Item[] = [
    { name: 't1.nii.gz', path: 'data/t1.nii.gz', type: 'file', selected: true },
    { name: 'mask.png', path: 'data/mask.png', type: 'file', selected: true },
];

const renderDialog = (onRegistered = vi.fn()) =>
    render(
        <MemoryRouter initialEntries={['/s3']}>
            <Routes>
                <Route
                    path="/s3"
                    element={
                        <MapS3DataToDatatypeDialog
                            open
                            projectId="proj"
                            items={items}
                            onClose={vi.fn()}
                            onRegistered={onRegistered}
                        />
                    }
                />
                <Route path="/projects/proj/data" element={<div>project data page</div>} />
            </Routes>
        </MemoryRouter>
    );

beforeEach(() => {
    vi.clearAllMocks();
    inspectSelection.mockResolvedValue({ items: [] });
});

it('shows each inspection result with its kind, badge and details', async () => {
    inspectSelection.mockResolvedValue({
        items: [
            {
                path: 'data/volume.zarr/',
                kind: 'ome-zarr',
                confidence: 0.75,
                evidence: ['.zattrs'],
                metadata: { zarr_version: 2, axes: ['z', 'y', 'x'] },
                validation: { ome_zarr: { valid: false, errors: ['bad scale'], warnings: ['old version'] } },
                suggestions: [],
            },
        ],
    });
    renderDialog();

    expect(await screen.findByText('data/volume.zarr/')).toBeInTheDocument();
    expect(screen.getByText('OME-Zarr')).toBeInTheDocument();
    expect(screen.getByText('Needs review')).toBeInTheDocument();
    expect(screen.getByText('Match: 75%')).toBeInTheDocument();
    expect(screen.getByText('Axes: z, y, x')).toBeInTheDocument();
    expect(screen.getByText('Metadata checks: failed')).toBeInTheDocument();
    expect(screen.getByText('old version')).toBeInTheDocument();
    expect(screen.getByText('bad scale')).toBeInTheDocument();
});

it('keeps Add disabled until a datatype is chosen, then shows the file slots and details', async () => {
    renderDialog();
    await waitFor(() => expect(inspectSelection).toHaveBeenCalled());
    const addButton = screen.getByRole('button', { name: 'Add to project data' });
    expect(addButton).toBeDisabled();
    expect(screen.queryByLabelText('Subject')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'pick datatype' }));

    expect(addButton).toBeEnabled();
    expect(screen.getByText('T1 image')).toBeInTheDocument();
    const slotSelects = screen.getAllByRole('combobox');
    expect(slotSelects.map((select) => select.textContent)).toEqual(['data/t1.nii.gz', 'data/mask.png']);
    expect(screen.getAllByText('t1 (required)').length).toBeGreaterThan(0);
    expect(screen.getByLabelText('Subject')).toBeInTheDocument();
});

it('registers the mapping, shows the count and links to project data', async () => {
    registerDatasets.mockResolvedValue({ count: 1 });
    const onRegistered = vi.fn();
    renderDialog(onRegistered);
    await waitFor(() => expect(inspectSelection).toHaveBeenCalled());
    fireEvent.click(screen.getByRole('button', { name: 'pick datatype' }));
    fireEvent.change(screen.getByLabelText('Subject'), { target: { value: 'sub-1' } });

    fireEvent.click(screen.getByRole('button', { name: 'Add to project data' }));

    expect(await screen.findByText('1 item added to project data.')).toBeInTheDocument();
    expect(registerDatasets).toHaveBeenCalledWith({
        project: 'proj',
        datatype: 'anat',
        datasets: [
            {
                files: [
                    { id: 't1', path: 'data/t1.nii.gz' },
                    { id: 'mask', path: 'data/mask.png' },
                ],
                desc: 'neuro/anat dataset',
                meta: { subject: 'sub-1', session: undefined },
            },
        ],
    });
    expect(onRegistered).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Done' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'View Project Data' }));
    expect(screen.getByText('project data page')).toBeInTheDocument();
});

it('shows the server error when registering fails', async () => {
    registerDatasets.mockRejectedValue({ response: { data: { message: 'no access' } } });
    renderDialog();
    await waitFor(() => expect(inspectSelection).toHaveBeenCalled());
    fireEvent.click(screen.getByRole('button', { name: 'pick datatype' }));

    fireEvent.click(screen.getByRole('button', { name: 'Add to project data' }));

    expect(await screen.findByText('no access')).toBeInTheDocument();
});
