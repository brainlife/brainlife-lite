import {
    describeItem,
    sortNeedsActionItems,
} from '@/features/ProjectProcessingSummary/components/SummaryNeedsAction.helpers';
import type { IDatatypesMap } from '@/domains/datatype/datatypeQueries';
import type { NeedsActionItem } from '@/features/ProjectProcessingSummary/hooks/useProcessingSummaryNeedsAction';
import type { IDataType } from '@/domains/app/App.model';
import { describe, expect, it } from 'vitest';

describe('describeItem', () => {
    it('describes an ambiguous input with a plural affected count', () => {
        const item: NeedsActionItem = { kind: 'ambiguous', inputId: 't1', affectedGroupCount: 3 };
        expect(describeItem(item)).toBe('Ambiguous input t1 · 3 subject/sessions');
    });

    it('uses the singular for one affected group', () => {
        const item: NeedsActionItem = { kind: 'ambiguous', inputId: 't1', affectedGroupCount: 1 };
        expect(describeItem(item)).toBe('Ambiguous input t1 · 1 subject/session');
    });

    it('lists the missing inputs of a waiting item', () => {
        const item: NeedsActionItem = {
            kind: 'waiting',
            missingInputs: [{ inputId: 'dwi' }, { inputId: 'bvecs' }] as NeedsActionItem['missingInputs'],
            affectedGroupCount: 2,
        };
        expect(describeItem(item)).toBe('Missing dwi, bvecs · 2 subject/sessions');
    });

    it('adds the datatype short name and required tags of each missing input', () => {
        const datatypeMap: IDatatypesMap = new Map([
            ['dt1', { datatype: { _id: 'dt1', name: 'neuro/anat/t1w' } as IDataType, datatypeTags: [] }],
        ]);
        const item: NeedsActionItem = {
            kind: 'waiting',
            missingInputs: [
                { inputId: 't1', datatype: 'dt1', datatypeTags: ['acpc_aligned', '!defaced'] },
                { inputId: 'mask', datatypeTags: ['brain'] },
                { inputId: 'other', datatypeTags: [] },
            ],
            affectedGroupCount: 1,
        };
        expect(describeItem(item, datatypeMap)).toBe(
            'Missing t1 (anat/t1w, acpc_aligned, !defaced), mask (brain), other · 1 subject/session'
        );
    });

    it('uses a populated datatype name when the map has not loaded', () => {
        const item: NeedsActionItem = {
            kind: 'waiting',
            missingInputs: [
                { inputId: 'dwi', datatype: { _id: 'dt2', name: 'neuro/dwi' } as IDataType, datatypeTags: [] },
            ],
            affectedGroupCount: 2,
        };
        expect(describeItem(item)).toBe('Missing dwi (dwi) · 2 subject/sessions');
    });

    it('treats a missing count as zero', () => {
        expect(describeItem({ kind: 'waiting' })).toBe('Missing  · 0 subject/sessions');
    });
});

describe('sortNeedsActionItems', () => {
    it('puts ambiguous items before waiting ones and keeps input order within a kind', () => {
        const items: NeedsActionItem[] = [
            { kind: 'waiting', taskId: 'w1' },
            { kind: 'ambiguous', inputId: 'a1' },
            { kind: 'waiting', taskId: 'w2' },
            { kind: 'ambiguous', inputId: 'a2' },
        ];
        const sorted = sortNeedsActionItems(items);
        expect(sorted.map((item) => item.taskId ?? item.inputId)).toEqual(['a1', 'a2', 'w1', 'w2']);
    });

    it('does not mutate the input array', () => {
        const items: NeedsActionItem[] = [{ kind: 'waiting' }, { kind: 'ambiguous' }];
        sortNeedsActionItems(items);
        expect(items.map((item) => item.kind)).toEqual(['waiting', 'ambiguous']);
    });
});
