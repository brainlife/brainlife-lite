import { IAppEditDraft } from '@/domains/app/AppEditDraft.model';
import { act, renderHook } from '@testing-library/react';
import { useCallback, useState } from 'react';
import { DraftUpdater } from '../AppSettings.helpers';
import useAppEditOutputs from './useAppEditOutputs';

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

describe('useAppEditOutputs', () => {
    it('adds, updates, swaps and removes outputs', () => {
        const { result } = renderHook(() => useDraftState(useAppEditOutputs));
        act(() => result.current.actions.addOutput());
        expect(result.current.draft.outputs).toHaveLength(3);
        act(() => result.current.actions.updateOutput(5, { archive: false }));
        expect(result.current.draft.outputs[0].archive).toBe(false);
        act(() => result.current.actions.swapOutputs(5, 6));
        expect(result.current.draft.outputs.map((o) => o.pid)).toEqual([6, 5, 7]);
        act(() => result.current.actions.removeOutput(6));
        expect(result.current.draft.outputs.map((o) => o.pid)).toEqual([5, 7]);
    });
});
