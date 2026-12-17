import { IAppEditDraft } from '@/domains/app/AppEditDraft.model';
import { act, renderHook } from '@testing-library/react';
import { useCallback, useState } from 'react';
import { DraftUpdater } from '../AppSettings.helpers';
import useAppEditInputs from './useAppEditInputs';

const initialDraft = {
    app: { _id: 'app-1', name: 'App', desc: '', inputs: [], outputs: [] },
    configParams: [
        { pid: 1, id: 'one', type: 'string', _order: 1 },
        { pid: 2, id: 'two', type: 'string', _order: 2 },
    ],
    inputs: [
        { pid: 3, id: 'in1', datatype_tags: [], optional: false, multi: false, files: [] },
        { pid: 4, id: 'in2', datatype_tags: [], optional: false, multi: false, files: [] },
    ],
    outputs: [
        { pid: 5, id: 'out1', datatype_tags: [], datatype_tags_pass: null, archive: true },
        { pid: 6, id: 'out2', datatype_tags: [], datatype_tags_pass: null, archive: true },
    ],
} as unknown as IAppEditDraft;

function useDraftState<T>(useActions: (updateDraft: (updater: DraftUpdater) => void) => T) {
    const [draft, setDraft] = useState(initialDraft);
    const updateDraft = useCallback((updater: DraftUpdater) => setDraft((current) => updater(current)), []);
    return { draft, actions: useActions(updateDraft) };
}

describe('useAppEditInputs', () => {
    it('adds, updates, swaps, edits files on and removes inputs', () => {
        const { result } = renderHook(() => useDraftState(useAppEditInputs));
        act(() => result.current.actions.addInput());
        expect(result.current.draft.inputs).toHaveLength(3);
        act(() => result.current.actions.updateInput(3, { id: 'renamed' }));
        expect(result.current.draft.inputs[0].id).toBe('renamed');
        act(() => result.current.actions.swapInputs(3, 4));
        expect(result.current.draft.inputs.map((i) => i.pid)).toEqual([4, 3, 7]);
        act(() => result.current.actions.addInputFile(4, 'f1'));
        act(() => result.current.actions.updateInputFile(4, 0, { id: 'f2' }));
        expect(result.current.draft.inputs[0].files).toEqual([{ id: 'f2', file_id: 'f1' }]);
        act(() => result.current.actions.removeInputFile(4, 0));
        expect(result.current.draft.inputs[0].files).toEqual([]);
        act(() => result.current.actions.setInputDatatype(4, { _id: 'dt', name: 'dt', files: [{ id: 'x' }] } as never));
        expect(result.current.draft.inputs[0].files).toEqual([{ id: 'x', file_id: 'x' }]);
        act(() => result.current.actions.removeInput(4));
        expect(result.current.draft.inputs.map((i) => i.pid)).toEqual([3, 7]);
    });
});
