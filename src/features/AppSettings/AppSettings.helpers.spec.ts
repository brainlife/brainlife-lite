import { IAppEditDraft } from '@/domains/app/AppEditDraft.model';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { describe, expect, it } from 'vitest';
import {
    addConfigParamToDraft,
    addInputFileToDraft,
    addInputToDraft,
    addMaintainerToDraft,
    addOutputToDraft,
    moveConfigParamInDraft,
    removeConfigParamFromDraft,
    removeInputFileFromDraft,
    removeInputFromDraft,
    removeMaintainerFromDraft,
    removeOutputFromDraft,
    setAppField,
    setInputDatatypeInDraft,
    swapInputsInDraft,
    swapOutputsInDraft,
    updateConfigParamInDraft,
    updateInputFileInDraft,
    updateInputInDraft,
    updateOutputInDraft,
} from './AppSettings.helpers';

function buildDraft(): IAppEditDraft {
    return {
        app: { _id: 'app-1', name: 'App', desc: '', admins: ['a'], inputs: [], outputs: [] },
        configParams: [
            { pid: 1, id: 'one', type: 'string', _order: 1 },
            { pid: 2, id: 'two', type: 'string', _order: 2 },
            { pid: 3, id: 'three', type: 'string', _order: 3 },
        ],
        inputs: [
            { pid: 4, id: 'in1', datatype_tags: [], optional: false, multi: false, files: [{ id: 'f', file_id: 'f' }] },
            { pid: 5, id: 'in2', datatype_tags: [], optional: false, multi: false, files: [] },
        ],
        outputs: [
            { pid: 6, id: 'out1', datatype_tags: [], datatype_tags_pass: null, archive: true },
            { pid: 7, id: 'out2', datatype_tags: [], datatype_tags_pass: null, archive: true },
        ],
    } as unknown as IAppEditDraft;
}

describe('app fields and maintainers', () => {
    it('sets one app field without touching the rest', () => {
        const next = setAppField(buildDraft(), 'name', 'Renamed');
        expect(next.app.name).toBe('Renamed');
        expect(next.app.admins).toEqual(['a']);
    });

    it('adds a maintainer once and removes one', () => {
        const added = addMaintainerToDraft(addMaintainerToDraft(buildDraft(), 'b'), 'b');
        expect(added.app.admins).toEqual(['a', 'b']);
        expect(removeMaintainerFromDraft(added, 'a').app.admins).toEqual(['b']);
    });
});

describe('config params', () => {
    it('adds a param after the highest order with the next pid', () => {
        const next = addConfigParamToDraft(buildDraft(), 'boolean');
        expect(next.configParams).toHaveLength(4);
        expect(next.configParams[3]).toMatchObject({ pid: 8, type: 'boolean', _order: 4 });
    });

    it('numbers the first param added to an empty list as 2', () => {
        const next = addConfigParamToDraft({ ...buildDraft(), configParams: [] }, 'string');
        expect(next.configParams).toHaveLength(1);
        expect(next.configParams[0]._order).toBe(2);
    });

    it('moves params that have no order yet by their position', () => {
        const unordered = () => {
            const draft = buildDraft();
            draft.configParams = draft.configParams.map((param) => ({ ...param, _order: undefined }));
            return draft;
        };
        expect(moveConfigParamInDraft(unordered(), 2, 'up').configParams.map((p) => p.pid)).toEqual([2, 1, 3]);
        expect(moveConfigParamInDraft(unordered(), 1, 'down').configParams.map((p) => p.pid)).toEqual([2, 1, 3]);
    });

    it('updates and removes a param by pid', () => {
        const updated = updateConfigParamInDraft(buildDraft(), 2, { desc: 'hi' });
        expect(updated.configParams[1].desc).toBe('hi');
        expect(removeConfigParamFromDraft(updated, 2).configParams.map((p) => p.pid)).toEqual([1, 3]);
    });

    it('moves a param up and down by swapping orders', () => {
        const up = moveConfigParamInDraft(buildDraft(), 2, 'up');
        expect(up.configParams.map((p) => p.pid)).toEqual([2, 1, 3]);
        const down = moveConfigParamInDraft(buildDraft(), 2, 'down');
        expect(down.configParams.map((p) => p.pid)).toEqual([1, 3, 2]);
    });

    it('leaves the draft alone at either edge or for an unknown pid', () => {
        const draft = buildDraft();
        expect(moveConfigParamInDraft(draft, 1, 'up')).toBe(draft);
        expect(moveConfigParamInDraft(draft, 3, 'down')).toBe(draft);
        expect(moveConfigParamInDraft(draft, 99, 'up')).toBe(draft);
        expect(moveConfigParamInDraft(draft, 99, 'down')).toBe(draft);
    });
});

describe('inputs', () => {
    const datatype: IDataType = { _id: 'dt', name: 'dt', files: [{ id: 'x', required: true }] };

    it('adds, updates and removes an input', () => {
        const added = addInputToDraft(buildDraft());
        expect(added.inputs[2]).toMatchObject({ pid: 8, files: [] });
        const updated = updateInputInDraft(added, 5, { id: 'renamed' });
        expect(updated.inputs[1].id).toBe('renamed');
        expect(removeInputFromDraft(updated, 5).inputs.map((i) => i.pid)).toEqual([4, 8]);
    });

    it('swaps two inputs and ignores unknown pids', () => {
        const draft = buildDraft();
        expect(swapInputsInDraft(draft, 4, 5).inputs.map((i) => i.pid)).toEqual([5, 4]);
        expect(swapInputsInDraft(draft, 4, 99)).toBe(draft);
    });

    it('sets and clears the datatype, resetting files and tags', () => {
        const set = setInputDatatypeInDraft(buildDraft(), 4, datatype);
        expect(set.inputs[0]).toMatchObject({ datatype, files: [{ id: 'x', file_id: 'x' }], datatype_tags: [] });
        const cleared = setInputDatatypeInDraft(set, 4, null);
        expect(cleared.inputs[0]).toMatchObject({ datatype: undefined, files: [] });
    });

    it('adds, updates and removes input files', () => {
        const added = addInputFileToDraft(buildDraft(), 5, 'abc');
        expect(added.inputs[1].files).toEqual([{ id: 'abc', file_id: 'abc' }]);
        expect(addInputFileToDraft(buildDraft(), 5).inputs[1].files).toEqual([{ id: '', file_id: '' }]);
        const updated = updateInputFileInDraft(added, 5, 0, { id: 'new' });
        expect(updated.inputs[1].files[0]).toEqual({ id: 'new', file_id: 'abc' });
        expect(removeInputFileFromDraft(updated, 5, 0).inputs[1].files).toEqual([]);
    });
});

describe('outputs', () => {
    it('adds, updates and removes an output', () => {
        const added = addOutputToDraft(buildDraft());
        expect(added.outputs[2]).toMatchObject({ pid: 8, archive: true });
        const updated = updateOutputInDraft(added, 6, { archive: false });
        expect(updated.outputs[0].archive).toBe(false);
        expect(removeOutputFromDraft(updated, 6).outputs.map((o) => o.pid)).toEqual([7, 8]);
    });

    it('swaps two outputs and ignores unknown pids', () => {
        const draft = buildDraft();
        expect(swapOutputsInDraft(draft, 6, 7).outputs.map((o) => o.pid)).toEqual([7, 6]);
        expect(swapOutputsInDraft(draft, 6, 99)).toBe(draft);
    });
});
