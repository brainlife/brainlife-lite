import { IDataType } from '@/domains/datatype/Datatype.model';
import { act, renderHook, waitFor } from '@testing-library/react';
import useDatatypeEdit, { DatatypeEditApi } from './useDatatypeEdit';

const mockNavigate = vi.fn();
const mockEnqueueSnackbar = vi.fn();
const mockUpdateDatatype = vi.fn();

vi.mock('react-router-dom', () => ({
    useNavigate: () => mockNavigate,
}));

vi.mock('notistack', () => ({
    useSnackbar: () => ({ enqueueSnackbar: mockEnqueueSnackbar }),
}));

vi.mock('@/domains/datatype/useUpdateDatatype', () => ({
    default: () => ({ mutate: mockUpdateDatatype, isPending: false }),
}));

function buildDatatype(overrides: Partial<IDataType> = {}): IDataType {
    return {
        _id: 'dt-1',
        __v: 1,
        name: 'neuro/anat/t1w',
        desc: 'T1',
        readme: '',
        admins: ['admin-1'],
        files: [{ id: 't1', filename: 't1.nii.gz', required: true, desc: 'volume' }],
        datatype_tags: [{ _id: 'tag-1', datatype_tag: 'acpc', desc: 'aligned' }],
        validator: 'brainlife/validator-neuro-anat-t1w',
        validator_branch: '1.0',
        groupAnalysis: true,
        uis: [{ _id: 'ui-1', name: 'NiiVue' }],
        samples: ['ds-1'],
        ...overrides,
    };
}

async function renderReadyForm(datatype: IDataType | undefined) {
    const hook = renderHook(({ current }) => useDatatypeEdit(current), {
        initialProps: { current: datatype },
    });

    if (datatype?._id) {
        await waitFor(() => {
            expect(hook.result.current).not.toBeNull();
        });
    }

    return hook;
}

function getApi(hook: { result: { current: DatatypeEditApi | null } }): DatatypeEditApi {
    if (!hook.result.current) {
        throw new Error('Expected useDatatypeEdit to be initialized');
    }
    return hook.result.current;
}

describe('useDatatypeEdit', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('returns null until a datatype with an id is loaded', () => {
        const { result } = renderHook(() => useDatatypeEdit(undefined));
        expect(result.current).toBeNull();
    });

    it('initializes a draft and marks edits dirty', async () => {
        const hook = await renderReadyForm(buildDatatype());
        expect(getApi(hook).draft.name).toBe('neuro/anat/t1w');
        expect(getApi(hook).isDirty).toBe(false);

        act(() => {
            getApi(hook).updateDraft({ name: 'neuro/anat/t1w-edited' });
        });

        expect(getApi(hook).draft.name).toBe('neuro/anat/t1w-edited');
        expect(getApi(hook).isDirty).toBe(true);
    });

    it('keeps unsaved edits through a refetch of the same version and resets on a new version', async () => {
        const hook = await renderReadyForm(buildDatatype());
        act(() => {
            getApi(hook).updateDraft({ name: 'neuro/anat/t1w-edited' });
        });

        hook.rerender({ current: buildDatatype() });
        expect(getApi(hook).draft.name).toBe('neuro/anat/t1w-edited');
        expect(getApi(hook).isDirty).toBe(true);

        hook.rerender({ current: buildDatatype({ __v: 2, name: 'neuro/anat/t1w-saved' }) });
        expect(getApi(hook).draft.name).toBe('neuro/anat/t1w-saved');
        expect(getApi(hook).isDirty).toBe(false);
    });

    it('adds a visualizer once and removes it', async () => {
        const hook = await renderReadyForm(buildDatatype());
        act(() => getApi(hook).setVisualizerSelected('ui-2', true));
        act(() => getApi(hook).setVisualizerSelected('ui-2', true));
        expect(getApi(hook).draft.uis).toEqual(['ui-1', 'ui-2']);
        act(() => getApi(hook).setVisualizerSelected('ui-1', false));
        expect(getApi(hook).draft.uis).toEqual(['ui-2']);
    });

    it('blocks submit when validation fails', async () => {
        const hook = await renderReadyForm(buildDatatype());

        act(() => {
            getApi(hook).updateDraft({ name: ' ' });
        });
        act(() => {
            getApi(hook).handleSubmit();
        });

        expect(mockUpdateDatatype).not.toHaveBeenCalled();
        expect(mockEnqueueSnackbar).toHaveBeenCalledWith({
            variant: 'error',
            message: 'Please enter a datatype name',
        });
    });

    it('submits a warehouse update and returns to the datatype page on cancel', async () => {
        const hook = await renderReadyForm(buildDatatype());

        act(() => {
            getApi(hook).updateFile(0, { kind: 'directory', name: 'volumes' });
        });
        act(() => {
            getApi(hook).handleSubmit();
        });

        expect(mockUpdateDatatype).toHaveBeenCalledWith(
            expect.objectContaining({
                id: 'dt-1',
                datatype: expect.objectContaining({
                    files: [expect.objectContaining({ id: 't1', dirname: 'volumes' })],
                    uis: ['ui-1'],
                }),
            }),
            expect.any(Object)
        );

        act(() => {
            getApi(hook).handleCancel();
        });
        expect(mockNavigate).toHaveBeenCalledWith('/datatypes/dt-1');
    });
});
