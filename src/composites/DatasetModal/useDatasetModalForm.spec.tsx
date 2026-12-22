import type { IDatasetDetail } from '@/domains/dataset/datasetQueries';
import { act, renderHook } from '@testing-library/react';
import { enqueueSnackbar } from 'notistack';
import { useEffect } from 'react';
import useDatasetModalForm from './useDatasetModalForm';

const { mutate } = vi.hoisted(() => ({ mutate: vi.fn() }));
vi.mock('@/domains/dataset/useUpdateDatasetById', () => ({ default: () => ({ mutate, isPending: false }) }));
vi.mock('notistack', () => ({ enqueueSnackbar: vi.fn() }));

const dataset = { _id: 'd1', meta: { subject: '01', run: 2 }, tags: ['x'], desc: 'hello' } as unknown as IDatasetDetail;

beforeEach(() => {
    mutate.mockReset();
    vi.mocked(enqueueSnackbar).mockReset();
});

describe('useDatasetModalForm', () => {
    it('starts clean with the dataset values', () => {
        const { result } = renderHook(() => useDatasetModalForm(dataset, 'p1'));
        expect(result.current.isDirty).toBe(false);
        expect(result.current.datasetForm.subject).toBe('01');
        expect(result.current.datasetForm.description).toBe('hello');
    });

    it('marks the form dirty on a change and clean again on reset', () => {
        const { result } = renderHook(() => useDatasetModalForm(dataset, 'p1'));
        act(() => result.current.handleDescriptionChange('new'));
        expect(result.current.isDirty).toBe(true);
        expect(result.current.datasetForm.description).toBe('new');
        act(() => result.current.handleReset());
        expect(result.current.isDirty).toBe(false);
        expect(result.current.datasetForm.description).toBe('hello');
    });

    it('falls back to an empty JSON object when the meta is cleared', () => {
        const { result } = renderHook(() => useDatasetModalForm(dataset, 'p1'));
        act(() => result.current.handleMetaChange(undefined));
        expect(result.current.datasetForm.metaWithoutSubjectOrSession).toBe('{}');
    });

    it('saves the edited dataset for the project', () => {
        const { result } = renderHook(() => useDatasetModalForm(dataset, 'p1'));
        act(() => result.current.handleSubjectChange('02'));
        act(() => result.current.handleSave());
        expect(mutate.mock.calls[0][0]).toEqual({
            dataset: { _id: 'd1', meta: { run: 2, subject: '02' }, tags: ['x'], desc: 'hello' },
            projectId: 'p1',
        });
    });

    it('does not save without a project', () => {
        const { result } = renderHook(() => useDatasetModalForm(dataset, undefined));
        act(() => result.current.handleSave());
        expect(mutate).not.toHaveBeenCalled();
    });

    it('shows an error and skips saving when the meta JSON is invalid', () => {
        const { result } = renderHook(() => useDatasetModalForm(dataset, 'p1'));
        act(() => result.current.handleMetaChange('{'));
        act(() => result.current.handleSave());
        expect(mutate).not.toHaveBeenCalled();
        expect(enqueueSnackbar).toHaveBeenCalledWith('There was an error', { variant: 'error' });
    });

    it('shows a success message and resets after a successful save', () => {
        mutate.mockImplementation((_vars, options) => options.onSuccess());
        const { result } = renderHook(() => useDatasetModalForm(dataset, 'p1'));
        act(() => result.current.handleSubjectChange('02'));
        act(() => result.current.handleSave());
        expect(enqueueSnackbar).toHaveBeenCalledWith('Updated dataset', { variant: 'success' });
        expect(result.current.isDirty).toBe(false);
    });

    it('tracks whether the meta JSON is valid and resets it', () => {
        const { result } = renderHook(() => useDatasetModalForm(dataset, 'p1'));
        expect(result.current.isValidJSON).toBe(true);
        act(() => result.current.handleJSONValidate(false));
        expect(result.current.isValidJSON).toBe(false);
        act(() => result.current.handleReset());
        expect(result.current.isValidJSON).toBe(true);
    });

    it('updates the session and annotations fields', () => {
        const { result } = renderHook(() => useDatasetModalForm(dataset, 'p1'));
        act(() => result.current.handleSessionChange('s2'));
        act(() => result.current.handleAnnotationsChange(['a', 'b']));
        expect(result.current.datasetForm.session).toBe('s2');
        expect(result.current.datasetForm.subject).toBe('01');
        expect(result.current.datasetForm.annotations).toEqual(['a', 'b']);
        expect(result.current.isDirty).toBe(true);
    });

    it('shows an error when the save request fails', () => {
        mutate.mockImplementation((_vars, options) => options.onError());
        const { result } = renderHook(() => useDatasetModalForm(dataset, 'p1'));
        act(() => result.current.handleSubjectChange('02'));
        act(() => result.current.handleSave());
        expect(enqueueSnackbar).toHaveBeenCalledWith('There was an error', { variant: 'error' });
        expect(result.current.isDirty).toBe(true);
    });

    it('reloads the form from a new dataset and drops unsaved edits', () => {
        const committedDescriptions: string[] = [];
        const { result, rerender } = renderHook(
            ({ current }) => {
                const form = useDatasetModalForm(current, 'p1');
                useEffect(() => {
                    committedDescriptions.push(form.datasetForm.description);
                });
                return form;
            },
            { initialProps: { current: dataset } }
        );
        act(() => result.current.handleDescriptionChange('draft'));
        act(() => result.current.handleJSONValidate(false));
        committedDescriptions.length = 0;
        rerender({ current: { ...dataset, desc: 'from server' } as IDatasetDetail });
        expect(committedDescriptions).toEqual(['from server']);
        expect(result.current.datasetForm.description).toBe('from server');
        expect(result.current.isDirty).toBe(false);
        expect(result.current.isValidJSON).toBe(true);
    });
});
