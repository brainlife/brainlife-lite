import { IDataType } from '@/domains/datatype/Datatype.model';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import type { S3Item } from '../s3.helpers';
import MapS3DataToDatatypeDialog from './MapS3DataToDatatypeDialog';

const anatomy: IDataType = {
    _id: 'anat',
    name: 'neuro/anat',
    files: [
        { id: 't1', filename: 't1.nii.gz', required: true, desc: 'T1 image' },
        { id: 'mask', ext: 'png', required: false },
    ],
};

const { inspectSelection, registerDatasets, mutationState } = vi.hoisted(() => ({
    inspectSelection: vi.fn(),
    registerDatasets: vi.fn(),
    mutationState: { inspecting: false, registering: false, picked: null as IDataType | null },
}));
vi.mock('@/domains/taskFile/useInspectS3Selection', () => ({
    default: () => ({ mutateAsync: inspectSelection, isPending: mutationState.inspecting }),
}));
vi.mock('@/domains/dataset/useRegisterS3VirtualDatasets', () => ({
    default: () => ({ mutateAsync: registerDatasets, isPending: mutationState.registering }),
}));
vi.mock('@/domains/datatype/SelectDatatype', () => ({
    default: ({ value, onChange }: { value?: IDataType; onChange: (next: IDataType) => void }) => (
        <button onClick={() => onChange(mutationState.picked ?? anatomy)}>{value?.name ?? 'pick datatype'}</button>
    ),
}));

const items: S3Item[] = [
    { name: 't1.nii.gz', path: 'data/t1.nii.gz', type: 'file', selected: true },
    { name: 'mask.png', path: 'data/mask.png', type: 'file', selected: true },
];

const renderDialog = ({ onRegistered = vi.fn(), onClose = vi.fn(), dialogItems = items } = {}) =>
    render(
        <MemoryRouter initialEntries={['/s3']}>
            <Routes>
                <Route
                    path="/s3"
                    element={
                        <MapS3DataToDatatypeDialog
                            open
                            projectId="proj"
                            items={dialogItems}
                            onClose={onClose}
                            onRegistered={onRegistered}
                        />
                    }
                />
                <Route path="/projects/proj/data" element={<div>project data page</div>} />
            </Routes>
        </MemoryRouter>
    );

const pickDatatype = async () => {
    await waitFor(() => expect(inspectSelection).toHaveBeenCalled());
    fireEvent.click(screen.getByRole('button', { name: 'pick datatype' }));
};

const addButton = () => screen.getByRole('button', { name: 'Add to project data' });

beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mutationState, { inspecting: false, registering: false, picked: null });
    inspectSelection.mockResolvedValue({ items: [] });
});

it('shows each inspection result with its kind, badge and details', async () => {
    inspectSelection.mockResolvedValue({
        items: [
            {
                path: 'data/volume.zarr/',
                kind: 'ome-zarr',
                confidence: 0.75,
                evidence: ['.zattrs', '.zgroup'],
                metadata: { zarr_version: 2, axes: ['z', 'y', 'x'] },
                validation: {
                    ome_zarr: { valid: false, errors: ['bad scale'], warnings: ['old version'] },
                    bids: { status: 'compatible-with-warnings', valid: true, errors: [], warnings: [] },
                },
                suggestions: [],
            },
            {
                path: 'data/scan.tif',
                kind: 'object',
                confidence: 0,
                evidence: [],
                metadata: { image_format: 'bigtiff', byte_order: 'little-endian' },
                validation: { tiff: { valid: true, kind: 'bigtiff' } },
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
    expect(screen.getByText('Found: .zattrs · .zgroup')).toBeInTheDocument();
    expect(screen.getByText('Metadata checks: failed')).toBeInTheDocument();
    expect(screen.getByText('BIDS: compatible with warnings')).toBeInTheDocument();
    expect(screen.getByText('old version')).toBeInTheDocument();
    expect(screen.getByText('bad scale')).toBeInTheDocument();

    expect(screen.getByText('File')).toBeInTheDocument();
    expect(screen.getByText('Format: BigTIFF · little endian')).toBeInTheDocument();
    expect(screen.getAllByText(/^Match:/)).toHaveLength(1);
});

it('says when inspection is running or unavailable', async () => {
    mutationState.inspecting = true;
    inspectSelection.mockRejectedValue(new Error('down'));
    renderDialog();

    expect(screen.getByText('Checking selected data…')).toBeInTheDocument();
    expect(
        await screen.findByText('Automatic inspection was unavailable. You can still map the data manually.')
    ).toBeInTheDocument();
});

it('keeps Add disabled until a datatype is chosen, then shows the file slots and details', async () => {
    renderDialog();
    await waitFor(() => expect(inspectSelection).toHaveBeenCalled());
    expect(addButton()).toBeDisabled();
    expect(screen.queryByLabelText('Subject')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'pick datatype' }));

    expect(addButton()).toBeEnabled();
    expect(screen.getByText('T1 image')).toBeInTheDocument();
    const slotSelects = screen.getAllByRole('combobox');
    expect(slotSelects.map((select) => select.textContent)).toEqual(['data/t1.nii.gz', 'data/mask.png']);
    expect(screen.getAllByText('t1 (required)').length).toBeGreaterThan(0);
    expect(screen.getByLabelText('Subject')).toBeInTheDocument();
});

it('offers "Not mapped" only for optional slots', async () => {
    renderDialog();
    await pickDatatype();
    const [t1Select, maskSelect] = screen.getAllByRole('combobox');

    fireEvent.mouseDown(t1Select);
    expect(within(screen.getByRole('listbox')).queryByText('Not mapped')).not.toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'Escape' });

    fireEvent.mouseDown(maskSelect);
    expect(within(screen.getByRole('listbox')).getByText('Not mapped')).toBeInTheDocument();
});

it('hides the slot list for a one-slot datatype and warns about a datatype with no files', async () => {
    mutationState.picked = { _id: 'img', name: 'image', files: [{ id: 'img', required: true }] };
    const { unmount } = renderDialog();
    await pickDatatype();
    expect(screen.queryAllByRole('combobox')).toHaveLength(0);
    expect(screen.getByLabelText('Subject')).toBeInTheDocument();
    unmount();

    mutationState.picked = { _id: 'empty', name: 'empty', files: [] };
    renderDialog();
    await pickDatatype();
    expect(screen.getByText('This datatype has no file definitions and cannot map S3 objects.')).toBeInTheDocument();
    expect(screen.queryByLabelText('Subject')).not.toBeInTheDocument();
    expect(addButton()).toBeDisabled();
});

it('keeps Add disabled when nothing is selected', async () => {
    renderDialog({ dialogItems: [] });
    await pickDatatype();

    expect(addButton()).toBeDisabled();
});

it('registers the mapping and details, shows the count and links to project data', async () => {
    registerDatasets.mockResolvedValue({ count: 1 });
    const onRegistered = vi.fn();
    renderDialog({ onRegistered });
    await pickDatatype();
    fireEvent.change(screen.getByLabelText('Subject'), { target: { value: 'sub-1' } });
    fireEvent.change(screen.getByLabelText('Session'), { target: { value: 'ses-1' } });
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'my data' } });
    fireEvent.mouseDown(screen.getAllByRole('combobox')[1]);
    fireEvent.click(within(screen.getByRole('listbox')).getByText('data/t1.nii.gz'));

    fireEvent.click(addButton());

    expect(await screen.findByText('1 item added to project data.')).toBeInTheDocument();
    expect(registerDatasets).toHaveBeenCalledWith({
        project: 'proj',
        datatype: 'anat',
        datasets: [
            {
                files: [
                    { id: 't1', path: 'data/t1.nii.gz' },
                    { id: 'mask', path: 'data/t1.nii.gz' },
                ],
                desc: 'my data',
                meta: { subject: 'sub-1', session: 'ses-1' },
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
    await pickDatatype();

    fireEvent.click(addButton());

    expect(await screen.findByText('no access')).toBeInTheDocument();
});

it('closes with Escape or the buttons, but not while saving', async () => {
    const onClose = vi.fn();
    const { unmount } = renderDialog({ onClose });
    await waitFor(() => expect(inspectSelection).toHaveBeenCalled());
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledTimes(2);
    unmount();

    mutationState.registering = true;
    onClose.mockClear();
    renderDialog({ onClose });
    await waitFor(() => expect(inspectSelection).toHaveBeenCalled());
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });

    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    expect(screen.getAllByRole('button').filter((button) => button.hasAttribute('disabled')).length).toBe(3);
});
