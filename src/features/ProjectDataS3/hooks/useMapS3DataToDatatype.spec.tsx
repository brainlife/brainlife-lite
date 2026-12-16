import { IDataType } from '@/domains/datatype/Datatype.model';
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import type { S3Item } from '../s3.helpers';
import useMapS3DataToDatatype from './useMapS3DataToDatatype';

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

const items: S3Item[] = [
    { name: 't1.nii.gz', path: 'data/t1.nii.gz', type: 'file', selected: true },
    { name: 'mask.png', path: 'data/mask.png', type: 'file', selected: true },
];
const anatomy: IDataType = {
    _id: 'anat',
    name: 'neuro/anat',
    files: [
        { id: 't1', filename: 't1.nii.gz', required: true },
        { id: 'mask', ext: 'png', required: false },
    ],
};
const single: IDataType = { _id: 'img', files: [{ id: 'img', required: true }] };

const render = (props: Partial<Parameters<typeof useMapS3DataToDatatype>[0]> = {}) =>
    renderHook((hookProps: Parameters<typeof useMapS3DataToDatatype>[0]) => useMapS3DataToDatatype(hookProps), {
        initialProps: { open: true, projectId: 'proj', items, onRegistered: vi.fn(), ...props },
    });

beforeEach(() => {
    vi.clearAllMocks();
    inspectSelection.mockResolvedValue({ items: [] });
});

it('inspects the selection on open and applies the best suggestion', async () => {
    inspectSelection.mockResolvedValue({
        items: [
            {
                path: 'data/t1.nii.gz',
                kind: 'object',
                confidence: 0.8,
                evidence: [],
                suggestions: [
                    {
                        datatype: anatomy,
                        confidence: 0.8,
                        mapping: { mask: { kind: 'object', path: 'data/t1.nii.gz' } },
                    },
                ],
            },
        ],
    });
    const { result } = render();

    await waitFor(() => expect(result.current.datatype).toBe(anatomy));
    expect(inspectSelection).toHaveBeenCalledWith({ projectId: 'proj', items });
    expect(result.current.inspection).toHaveLength(1);
    expect(result.current.mapping).toEqual({ t1: 'data/t1.nii.gz', mask: 'data/t1.nii.gz' });
});

it('does not inspect while closed', () => {
    render({ open: false });
    expect(inspectSelection).not.toHaveBeenCalled();
});

it('shows a warning when inspection fails', async () => {
    inspectSelection.mockRejectedValue(new Error('down'));
    const { result } = render();

    await waitFor(() =>
        expect(result.current.inspectionError).toBe(
            'Automatic inspection was unavailable. You can still map the data manually.'
        )
    );
    expect(result.current.datatype).toBeNull();
});

it('resets the form each time it opens', async () => {
    const { result, rerender } = render();
    await waitFor(() => expect(inspectSelection).toHaveBeenCalledTimes(1));
    act(() => {
        result.current.handleDatatypeChange(anatomy);
        result.current.setSubject('s1');
        result.current.setSession('ses');
        result.current.setDescription('d');
    });

    rerender({ open: false, projectId: 'proj', items, onRegistered: vi.fn() });
    rerender({ open: true, projectId: 'proj', items, onRegistered: vi.fn() });

    await waitFor(() => expect(inspectSelection).toHaveBeenCalledTimes(2));
    expect(result.current.datatype).toBeNull();
    expect(result.current.mapping).toEqual({});
    expect([result.current.subject, result.current.session, result.current.description]).toEqual(['', '', '']);
});

it('clears the old error and inspection results when it opens again', async () => {
    inspectSelection.mockResolvedValueOnce({
        items: [{ path: 'data/t1.nii.gz', kind: 'object', confidence: 0, evidence: [], suggestions: [] }],
    });
    registerDatasets.mockRejectedValue({ response: { data: { message: 'no access' } } });
    const { result, rerender } = render();
    await waitFor(() => expect(result.current.inspection).toHaveLength(1));
    act(() => result.current.handleDatatypeChange(single));
    await act(() => result.current.handleRegister());
    expect(result.current.error).toBe('no access');

    inspectSelection.mockReturnValue(new Promise(() => undefined));
    rerender({ open: false, projectId: 'proj', items, onRegistered: vi.fn() });
    rerender({ open: true, projectId: 'proj', items, onRegistered: vi.fn() });

    expect(result.current.error).toBe('');
    expect(result.current.inspection).toEqual([]);
});

it('clears the success count and inspection warning when it opens again', async () => {
    inspectSelection.mockRejectedValueOnce(new Error('down'));
    registerDatasets.mockResolvedValue({ count: 1 });
    const { result, rerender } = render();
    await waitFor(() => expect(result.current.inspectionError).not.toBe(''));
    act(() => result.current.handleDatatypeChange(single));
    await act(() => result.current.handleRegister());
    expect(result.current.registeredCount).toBe(1);

    inspectSelection.mockReturnValue(new Promise(() => undefined));
    rerender({ open: false, projectId: 'proj', items, onRegistered: vi.fn() });
    rerender({ open: true, projectId: 'proj', items, onRegistered: vi.fn() });

    expect(result.current.registeredCount).toBeNull();
    expect(result.current.inspectionError).toBe('');
});

it('remaps the files and clears the error when the datatype changes', async () => {
    const { result } = render();
    await waitFor(() => expect(inspectSelection).toHaveBeenCalled());

    act(() => result.current.handleDatatypeChange({ ...anatomy, _id: undefined }));
    await act(() => result.current.handleRegister());
    expect(registerDatasets).not.toHaveBeenCalled();

    act(() => result.current.handleDatatypeChange(anatomy));
    act(() => result.current.handleSlotMappingChange('t1', ''));
    await act(() => result.current.handleRegister());
    expect(result.current.error).toBe('Choose a file or folder for “t1”.');

    act(() => result.current.handleDatatypeChange(anatomy));
    expect(result.current.error).toBe('');
    expect(result.current.datatypeFiles).toBe(anatomy.files);
    expect(result.current.mapping).toEqual({ t1: 'data/t1.nii.gz', mask: 'data/mask.png' });
});

it('updates one slot without touching the others', async () => {
    const { result } = render();
    await waitFor(() => expect(inspectSelection).toHaveBeenCalled());
    act(() => result.current.handleDatatypeChange(anatomy));

    act(() => result.current.handleSlotMappingChange('mask', 'data/other.png'));
    expect(result.current.mapping).toEqual({ t1: 'data/t1.nii.gz', mask: 'data/other.png' });
});

it('registers the datasets and reports the count', async () => {
    registerDatasets.mockResolvedValue({ count: 2 });
    const onRegistered = vi.fn();
    const { result } = render({ onRegistered });
    await waitFor(() => expect(inspectSelection).toHaveBeenCalled());
    act(() => {
        result.current.handleDatatypeChange(single);
        result.current.setSubject(' s1 ');
    });

    await act(() => result.current.handleRegister());

    expect(registerDatasets).toHaveBeenCalledWith({
        project: 'proj',
        datatype: 'img',
        datasets: [
            { files: [{ id: 'img', path: 'data/t1.nii.gz' }], desc: 't1.nii.gz', meta: { subject: 's1' } },
            { files: [{ id: 'img', path: 'data/mask.png' }], desc: 'mask.png', meta: { subject: 's1' } },
        ],
    });
    expect(result.current.registeredCount).toBe(2);
    expect(onRegistered).toHaveBeenCalledTimes(1);
});

it('stops before registering when the selection does not fit the datatype', async () => {
    const { result } = render();
    await waitFor(() => expect(inspectSelection).toHaveBeenCalled());
    act(() => result.current.handleDatatypeChange({ _id: 'z', files: [{ id: 'z', dirname: 'z', required: true }] }));

    await act(() => result.current.handleRegister());

    expect(result.current.error).toBe('Select at least one folder for this datatype.');
    expect(registerDatasets).not.toHaveBeenCalled();
});

it('shows the server error when registering fails', async () => {
    registerDatasets.mockRejectedValue({ response: { data: { errors: ['bad path'] } } });
    const onRegistered = vi.fn();
    const { result } = render({ onRegistered });
    await waitFor(() => expect(inspectSelection).toHaveBeenCalled());
    act(() => result.current.handleDatatypeChange(anatomy));

    await act(() => result.current.handleRegister());

    expect(result.current.error).toBe('bad path');
    expect(result.current.registeredCount).toBeNull();
    expect(onRegistered).not.toHaveBeenCalled();
});
