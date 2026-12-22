import { IAppEditDraft } from '@/domains/app/AppEditDraft.model';
import { act, renderHook } from '@testing-library/react';
import { useCallback, useState } from 'react';
import { DraftUpdater } from '../AppSettings.helpers';
import useAppEditConfigParams from './useAppEditConfigParams';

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

describe('useAppEditConfigParams', () => {
    it('adds, updates, moves and removes config params through the draft updater', () => {
        const { result } = renderHook(() => useDraftState(useAppEditConfigParams));
        act(() => result.current.actions.addConfigParam('number'));
        expect(result.current.draft.configParams.map((p) => p.pid)).toEqual([1, 2, 7]);
        act(() => result.current.actions.updateConfigParam(1, { desc: 'd' }));
        expect(result.current.draft.configParams[0].desc).toBe('d');
        act(() => result.current.actions.moveConfigParamDown(1));
        expect(result.current.draft.configParams.map((p) => p.pid)).toEqual([2, 1, 7]);
        act(() => result.current.actions.moveConfigParamUp(7));
        expect(result.current.draft.configParams.map((p) => p.pid)).toEqual([2, 7, 1]);
        act(() => result.current.actions.removeConfigParam(7));
        expect(result.current.draft.configParams.map((p) => p.pid)).toEqual([2, 1]);
    });
});
