import { beforeEach, describe, expect, it, vi, type MockedFunction } from 'vitest';
import type { IProjectPipeline, IProjectPipelineGroup, IProjectPipelineGroupItem } from './Pipeline.model';
import { v4 as uuid } from 'uuid';
import {
    addAutomationGroup,
    addRuleToPipeline,
    canReorderPipelineItem,
    deleteAutomationGroup,
    findRuleGroupId,
    getPipelineGroupOptions,
    isCanvasSafeGroupId,
    moveRuleInPipeline,
    removeRuleFromPipeline,
    reorderPipelineItem,
    updateAutomationGroup,
} from './useUpdateProjectPipelines.helpers';

vi.mock('uuid', () => ({
    v4: vi.fn(),
}));

function resetUuidMock() {
    let counter = 0;
    (vi.mocked(uuid) as unknown as MockedFunction<() => string>).mockImplementation(() => {
        counter += 1;
        return `uuid-${counter}`;
    });
}

function rule(ruleId: string, id = `item-${ruleId}`): IProjectPipelineGroupItem {
    return { type: 'rule', ruleId, id };
}

function group(
    id: string,
    name: string,
    items: IProjectPipelineGroupItem[] = [],
    extras: Partial<IProjectPipelineGroup> = {}
): IProjectPipelineGroup {
    return { type: 'group', id, name, items, open: true, ...extras };
}

function pipeline(items: (IProjectPipelineGroup | IProjectPipelineGroupItem)[]): IProjectPipeline {
    return { type: 'group', name: '', open: true, items };
}

beforeEach(() => {
    resetUuidMock();
});

describe('isCanvasSafeGroupId', () => {
    it('accepts uuid-like ids and rejects legacy Math.random ids', () => {
        expect(isCanvasSafeGroupId('a1b2c3d4-e5f6-7890-abcd-ef1234567890')).toBe(true);
        expect(isCanvasSafeGroupId('uuid-1')).toBe(true);
        expect(isCanvasSafeGroupId('0.9074240549585806')).toBe(false);
        expect(isCanvasSafeGroupId('')).toBe(false);
        expect(isCanvasSafeGroupId(undefined)).toBe(false);
    });
});

describe('addAutomationGroup', () => {
    it('creates a pipeline with the new group when pipeline is undefined', () => {
        expect(addAutomationGroup(undefined, 'My group')).toEqual({
            items: [{ type: 'group', id: 'uuid-1', name: 'My group', items: [], open: true }],
            type: 'group',
            open: true,
            name: '',
        });
    });

    it('appends a group and forces open', () => {
        const existing = pipeline([rule('r1')]);
        existing.open = false;

        expect(addAutomationGroup(existing, '  Group A  ')).toEqual({
            ...existing,
            open: true,
            items: [rule('r1'), { type: 'group', id: 'uuid-1', name: 'Group A', items: [], open: true }],
        });
    });

    it('defaults name to "New group" when blank after trim', () => {
        expect(addAutomationGroup(pipeline([]), '   ').items?.[0]).toMatchObject({
            name: 'New group',
        });
    });

    it('treats missing items as an empty list', () => {
        expect(addAutomationGroup({ type: 'group', name: '', open: false }, 'G').items).toEqual([
            { type: 'group', id: 'uuid-1', name: 'G', items: [], open: true },
        ]);
    });
});

describe('deleteAutomationGroup', () => {
    it('promotes group rules to top-level in place of the group', () => {
        const result = deleteAutomationGroup(
            pipeline([rule('before'), group('g1', 'Group', [rule('a'), rule('b')]), rule('after')]),
            1
        );

        expect(result.items).toEqual([rule('before'), rule('a'), rule('b'), rule('after')]);
    });

    it('filters out group items without ruleId and generates ids when missing', () => {
        const result = deleteAutomationGroup(
            pipeline([
                group('g1', 'Group', [
                    { type: 'rule', ruleId: 'keep', id: 'keep-id' },
                    { type: 'rule' },
                    { type: 'rule', ruleId: 'needs-id' },
                ]),
            ]),
            0
        );

        expect(result.items).toEqual([
            { type: 'rule', ruleId: 'keep', id: 'keep-id' },
            { type: 'rule', ruleId: 'needs-id', id: 'uuid-1' },
        ]);
    });

    it('throws when the index is not a group', () => {
        expect(() => deleteAutomationGroup(pipeline([rule('r1')]), 0)).toThrow('automation group not found');
        expect(() => deleteAutomationGroup(pipeline([group('g1', 'G')]), 99)).toThrow('automation group not found');
    });
});

describe('updateAutomationGroup', () => {
    it('updates name and color', () => {
        const result = updateAutomationGroup(pipeline([group('g1', 'Old', [], { color: 'red' })]), 0, {
            name: '  New  ',
            color: 'blue',
        });

        expect(result.items?.[0]).toEqual({
            type: 'group',
            id: 'g1',
            name: 'New',
            items: [],
            open: true,
            color: 'blue',
        });
    });

    it('clears color when omitted or empty', () => {
        const withColor = pipeline([group('g1', 'Old', [], { color: 'red' })]);

        expect(updateAutomationGroup(withColor, 0, { name: 'A' }).items?.[0]).toMatchObject({
            color: undefined,
        });
        expect(updateAutomationGroup(withColor, 0, { name: 'A', color: '' }).items?.[0]).toMatchObject({
            color: undefined,
        });
    });

    it('throws when the index is not a group or name is blank', () => {
        expect(() => updateAutomationGroup(pipeline([rule('r1')]), 0, { name: 'X' })).toThrow(
            'automation group not found'
        );
        expect(() => updateAutomationGroup(pipeline([group('g1', 'Old')]), 0, { name: '  ' })).toThrow(
            'group name is required'
        );
    });
});

describe('reorderPipelineItem', () => {
    describe('group', () => {
        it('swaps with the adjacent top-level item (group or free rule)', () => {
            const source = pipeline([
                group('g1', 'First'),
                rule('between'),
                group('g2', 'Second'),
                group('g3', 'Third'),
            ]);

            expect(reorderPipelineItem(source, { type: 'group', itemIndex: 2 }, 'up')?.items).toEqual([
                group('g1', 'First'),
                group('g2', 'Second'),
                rule('between'),
                group('g3', 'Third'),
            ]);

            expect(reorderPipelineItem(source, { type: 'group', itemIndex: 0 }, 'down')?.items).toEqual([
                rule('between'),
                group('g1', 'First'),
                group('g2', 'Second'),
                group('g3', 'Third'),
            ]);
        });

        it('returns null at boundaries or for a non-group index', () => {
            const source = pipeline([group('g1', 'First'), rule('r1'), group('g2', 'Second')]);

            expect(reorderPipelineItem(source, { type: 'group', itemIndex: 0 }, 'up')).toBeNull();
            expect(reorderPipelineItem(source, { type: 'group', itemIndex: 2 }, 'down')).toBeNull();
            expect(reorderPipelineItem(source, { type: 'group', itemIndex: 1 }, 'up')).toBeNull();
        });
    });

    describe('ungroupedRule', () => {
        it('swaps with the adjacent top-level item (group or free rule)', () => {
            const source = pipeline([rule('r1'), group('g1', 'Group'), rule('r2'), rule('r3')]);

            expect(reorderPipelineItem(source, { type: 'ungroupedRule', ruleId: 'r2' }, 'up')?.items).toEqual([
                rule('r1'),
                rule('r2'),
                group('g1', 'Group'),
                rule('r3'),
            ]);

            expect(reorderPipelineItem(source, { type: 'ungroupedRule', ruleId: 'r1' }, 'down')?.items).toEqual([
                group('g1', 'Group'),
                rule('r1'),
                rule('r2'),
                rule('r3'),
            ]);
        });

        it('returns null at boundaries or when the rule is missing', () => {
            const source = pipeline([rule('r1'), group('g1', 'Group'), rule('r2')]);

            expect(reorderPipelineItem(source, { type: 'ungroupedRule', ruleId: 'r1' }, 'up')).toBeNull();
            expect(reorderPipelineItem(source, { type: 'ungroupedRule', ruleId: 'r2' }, 'down')).toBeNull();
            expect(reorderPipelineItem(source, { type: 'ungroupedRule', ruleId: 'missing' }, 'up')).toBeNull();
        });
    });

    describe('ruleInGroup', () => {
        it('reorders rules within a group', () => {
            const source = pipeline([group('g1', 'Group', [rule('a'), rule('b'), rule('c')])]);

            expect(
                reorderPipelineItem(source, { type: 'ruleInGroup', groupItemIndex: 0, ruleId: 'b' }, 'up')?.items
            ).toEqual([group('g1', 'Group', [rule('b'), rule('a'), rule('c')])]);

            expect(
                reorderPipelineItem(source, { type: 'ruleInGroup', groupItemIndex: 0, ruleId: 'b' }, 'down')?.items
            ).toEqual([group('g1', 'Group', [rule('a'), rule('c'), rule('b')])]);
        });

        it('returns null at boundaries, missing group, or missing rule', () => {
            const source = pipeline([group('g1', 'Group', [rule('a'), rule('b')]), rule('top')]);

            expect(
                reorderPipelineItem(source, { type: 'ruleInGroup', groupItemIndex: 0, ruleId: 'a' }, 'up')
            ).toBeNull();
            expect(
                reorderPipelineItem(source, { type: 'ruleInGroup', groupItemIndex: 0, ruleId: 'b' }, 'down')
            ).toBeNull();
            expect(
                reorderPipelineItem(source, { type: 'ruleInGroup', groupItemIndex: 1, ruleId: 'a' }, 'up')
            ).toBeNull();
            expect(
                reorderPipelineItem(source, { type: 'ruleInGroup', groupItemIndex: 0, ruleId: 'missing' }, 'up')
            ).toBeNull();
        });
    });
});

describe('canReorderPipelineItem', () => {
    it('returns false when pipeline is undefined', () => {
        expect(canReorderPipelineItem(undefined, { type: 'group', itemIndex: 0 }, 'up')).toBe(false);
    });

    it('mirrors whether reorderPipelineItem succeeds', () => {
        const source = pipeline([group('g1', 'First'), group('g2', 'Second')]);

        expect(canReorderPipelineItem(source, { type: 'group', itemIndex: 0 }, 'down')).toBe(true);
        expect(canReorderPipelineItem(source, { type: 'group', itemIndex: 0 }, 'up')).toBe(false);
    });
});

describe('moveRuleInPipeline', () => {
    it('moves a top-level rule into a group', () => {
        // Target group index must still be valid after the source rule is removed.
        const result = moveRuleInPipeline(
            pipeline([group('g1', 'Group', [rule('r2')]), rule('r1'), rule('r3')]),
            'r1',
            { type: 'group', itemIndex: 0 }
        );

        expect(result.items).toEqual([
            group('g1', 'Group', [rule('r2'), { type: 'rule', ruleId: 'r1', id: 'uuid-1' }]),
            rule('r3'),
        ]);
    });

    it('moves a grouped rule to ungrouped', () => {
        const result = moveRuleInPipeline(
            pipeline([group('g1', 'Group', [rule('r1'), rule('r2')]), rule('r3')]),
            'r1',
            { type: 'ungrouped' }
        );

        expect(result.items).toEqual([
            group('g1', 'Group', [rule('r2')]),
            rule('r3'),
            { type: 'rule', ruleId: 'r1', id: 'uuid-1' },
        ]);
    });

    it('moves a rule between groups', () => {
        const result = moveRuleInPipeline(
            pipeline([group('g1', 'A', [rule('r1')]), group('g2', 'B', [rule('r2')])]),
            'r1',
            { type: 'group', itemIndex: 1 }
        );

        expect(result.items).toEqual([
            group('g1', 'A', []),
            group('g2', 'B', [rule('r2'), { type: 'rule', ruleId: 'r1', id: 'uuid-1' }]),
        ]);
    });

    it('does nothing special when the group index does not point at a group', () => {
        const result = moveRuleInPipeline(pipeline([rule('r1'), rule('r2')]), 'r1', {
            type: 'group',
            itemIndex: 0,
        });

        // Rule is removed, but never re-inserted because index 0 is no longer a group.
        expect(result.items).toEqual([rule('r2')]);
    });
});

describe('addRuleToPipeline', () => {
    it('creates a pipeline when undefined', () => {
        expect(addRuleToPipeline(undefined, 'r1')).toEqual({
            items: [{ type: 'rule', ruleId: 'r1', id: 'uuid-1' }],
            type: 'group',
            open: true,
            name: '',
        });
    });

    it('appends a rule and forces open', () => {
        const existing = pipeline([rule('r1')]);
        existing.open = false;

        expect(addRuleToPipeline(existing, 'r2')).toEqual({
            ...existing,
            open: true,
            items: [rule('r1'), { type: 'rule', ruleId: 'r2', id: 'uuid-1' }],
        });
    });
});

describe('removeRuleFromPipeline', () => {
    it('removes a top-level rule', () => {
        expect(removeRuleFromPipeline(pipeline([rule('r1'), rule('r2')]), 'r1').items).toEqual([rule('r2')]);
    });

    it('removes a rule nested in a group and leaves the empty group', () => {
        expect(
            removeRuleFromPipeline(pipeline([group('g1', 'Group', [rule('r1'), rule('r2')]), rule('r3')]), 'r1').items
        ).toEqual([group('g1', 'Group', [rule('r2')]), rule('r3')]);
    });

    it('is a no-op when the rule is missing', () => {
        const source = pipeline([rule('r1'), group('g1', 'Group', [rule('r2')])]);
        expect(removeRuleFromPipeline(source, 'missing').items).toEqual(source.items);
    });
});

describe('getPipelineGroupOptions', () => {
    it('returns an empty list when there is no pipeline', () => {
        expect(getPipelineGroupOptions(undefined)).toEqual([]);
    });

    it('lists only groups with their item index and a fallback name', () => {
        const pipelines: IProjectPipeline = {
            items: [
                { type: 'rule', ruleId: 'r1' },
                { type: 'group', id: 'g1', name: 'Preprocessing', items: [] },
                { type: 'group', id: 'g2', items: [] },
            ],
        };
        expect(getPipelineGroupOptions(pipelines)).toEqual([
            { itemIndex: 1, id: 'g1', name: 'Preprocessing' },
            { itemIndex: 2, id: 'g2', name: 'Group 3' },
        ]);
    });
});

describe('findRuleGroupId', () => {
    const pipelines: IProjectPipeline = {
        items: [
            { type: 'rule', ruleId: 'free' },
            { type: 'group', id: 'g1', items: [{ type: 'rule', ruleId: 'inGroup' }] },
        ],
    };

    it('returns the id of the group holding the rule', () => {
        expect(findRuleGroupId(pipelines, 'inGroup')).toBe('g1');
    });

    it('returns undefined for a free rule, an unknown rule, or missing input', () => {
        expect(findRuleGroupId(pipelines, 'free')).toBeUndefined();
        expect(findRuleGroupId(pipelines, 'nope')).toBeUndefined();
        expect(findRuleGroupId(pipelines, undefined)).toBeUndefined();
        expect(findRuleGroupId(undefined, 'inGroup')).toBeUndefined();
    });

    it('returns undefined without a rule id even when a group holds an item with no rule id', () => {
        const withBareItem = { items: [{ type: 'group', id: 'g1', items: [{ type: 'rule' }] }] } as IProjectPipeline;
        expect(findRuleGroupId(withBareItem, undefined)).toBeUndefined();
    });

    it('returns undefined when the first group does not hold the rule and has an id', () => {
        const noMatch: IProjectPipeline = {
            items: [{ type: 'group', id: 'g1', items: [{ type: 'rule', ruleId: 'other' }] }],
        };
        expect(findRuleGroupId(noMatch, 'inGroup')).toBeUndefined();
    });
});
