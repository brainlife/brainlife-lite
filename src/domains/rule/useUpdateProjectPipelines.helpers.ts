import { IProjectPipeline, IProjectPipelineGroup, IProjectPipelineGroupItem } from './Pipeline.model';
import { v4 as uuid } from 'uuid';

export type PipelineReorderDirection = 'up' | 'down';

export type PipelineReorderTarget =
    /** Reorder a top-level group among adjacent top-level items (groups or free rules) */
    | { type: 'group'; itemIndex: number }
    /** Reorder a rule inside a group */
    | { type: 'ruleInGroup'; groupItemIndex: number; ruleId: string }
    /** Reorder a top-level free rule among adjacent top-level items */
    | { type: 'ungroupedRule'; ruleId: string };

export type MoveRuleTarget = { type: 'ungrouped' } | { type: 'group'; itemIndex: number };

/**
 * Group ids must be CSS/ELK-safe. Rejects legacy `Math.random()` ids like `0.603…`
 * (dots) and empty/missing values. UUIDs and `uuid()`-style ids are fine.
 */
export function isCanvasSafeGroupId(value: unknown): value is string {
    return typeof value === 'string' && value.length > 0 && /^[a-zA-Z0-9_-]+$/.test(value);
}

function emptyPipeline(): IProjectPipeline {
    return {
        items: [],
        type: 'group',
        open: true,
        name: '',
    };
}

function swapIndices<T>(items: T[], fromIndex: number, toIndex: number): T[] {
    const next = [...items];
    [next[fromIndex], next[toIndex]] = [next[toIndex], next[fromIndex]];
    return next;
}

function removeRuleFromPipelineItems(
    items: (IProjectPipelineGroup | IProjectPipelineGroupItem)[],
    ruleId: string
): (IProjectPipelineGroup | IProjectPipelineGroupItem)[] {
    return items
        .map((item) => {
            if (item.type === 'group') {
                const group = item as IProjectPipelineGroup;
                return {
                    ...group,
                    items: (group.items || []).filter((groupItem) => groupItem.ruleId !== ruleId),
                };
            }
            return item;
        })
        .filter((item) => {
            if (item.type === 'group') return true;
            return (item as IProjectPipelineGroupItem).ruleId !== ruleId;
        });
}

/** Append a new empty automation group to the pipeline. */
export function addAutomationGroup(pipeline: IProjectPipeline | undefined, name: string): IProjectPipeline {
    const newGroup: IProjectPipelineGroup = {
        type: 'group',
        id: uuid(),
        name: name.trim() || 'New group',
        items: [],
        open: true,
    };

    if (!pipeline) {
        return { ...emptyPipeline(), items: [newGroup] };
    }

    return {
        ...pipeline,
        open: true,
        items: [...(pipeline.items || []), newGroup],
    };
}

/**
 * Remove a pipeline group and promote its rules to top-level (ungrouped) items
 * in place of the removed group.
 */
export function deleteAutomationGroup(pipeline: IProjectPipeline, itemIndex: number): IProjectPipeline {
    const items = [...(pipeline.items || [])];
    const groupItem = items[itemIndex];
    if (!groupItem || groupItem.type !== 'group') {
        throw new Error('automation group not found');
    }

    const group = groupItem as IProjectPipelineGroup;
    const promotedRules: IProjectPipelineGroupItem[] = (group.items || [])
        .filter((item) => !!item.ruleId)
        .map((item) => ({
            type: 'rule' as const,
            ruleId: item.ruleId,
            id: item.id || uuid(),
        }));

    return {
        ...pipeline,
        items: [...items.slice(0, itemIndex), ...promotedRules, ...items.slice(itemIndex + 1)],
    };
}

/** Update an automation group's name and/or color. */
export function updateAutomationGroup(
    pipeline: IProjectPipeline,
    itemIndex: number,
    updates: { name: string; color?: string }
): IProjectPipeline {
    const items = [...(pipeline.items || [])];
    const groupItem = items[itemIndex];
    if (!groupItem || groupItem.type !== 'group') {
        throw new Error('automation group not found');
    }

    const trimmedName = updates.name.trim();
    if (!trimmedName) throw new Error('group name is required');

    items[itemIndex] = {
        ...(groupItem as IProjectPipelineGroup),
        name: trimmedName,
        color: updates.color || undefined,
    };

    return { ...pipeline, items };
}

/** Reorder a group or rule. Returns null if the move is not possible. */
export function reorderPipelineItem(
    pipeline: IProjectPipeline,
    target: PipelineReorderTarget,
    direction: PipelineReorderDirection
): IProjectPipeline | null {
    const items = [...(pipeline.items || [])];

    if (target.type === 'group') {
        const itemIndex = target.itemIndex;
        if (itemIndex < 0 || itemIndex >= items.length || items[itemIndex]?.type !== 'group') return null;
        const swapIndex = direction === 'up' ? itemIndex - 1 : itemIndex + 1;
        if (swapIndex < 0 || swapIndex >= items.length) return null;
        return { ...pipeline, items: swapIndices(items, itemIndex, swapIndex) };
    } else if (target.type === 'ungroupedRule') {
        const itemIndex = items.findIndex((item) => (item as IProjectPipelineGroupItem).ruleId === target.ruleId);
        if (itemIndex < 0) return null;
        const swapIndex = direction === 'up' ? itemIndex - 1 : itemIndex + 1;
        if (swapIndex < 0 || swapIndex >= items.length) return null;
        return { ...pipeline, items: swapIndices(items, itemIndex, swapIndex) };
    } else {
        // ruleInGroup
        const groupItem = items[target.groupItemIndex];
        if (!groupItem || groupItem.type !== 'group') return null;
        const group = groupItem as IProjectPipelineGroup;
        const groupItems = [...(group.items || [])];
        const position = groupItems.findIndex((item) => item.ruleId === target.ruleId);
        if (position < 0) return null;
        const swapPosition = direction === 'up' ? position - 1 : position + 1;
        if (swapPosition < 0 || swapPosition >= groupItems.length) return null;

        const nextGroupItems = swapIndices(groupItems, position, swapPosition);
        const nextItems = [...items];
        nextItems[target.groupItemIndex] = { ...group, items: nextGroupItems };
        return { ...pipeline, items: nextItems };
    }
}

/** Whether the target can move in the given direction in the current pipeline. */
export function canReorderPipelineItem(
    pipeline: IProjectPipeline | undefined,
    target: PipelineReorderTarget,
    direction: PipelineReorderDirection
): boolean {
    if (!pipeline) return false;
    return reorderPipelineItem(pipeline, target, direction) != null;
}

/** Move a rule into a group or to the ungrouped list. */
export function moveRuleInPipeline(
    pipeline: IProjectPipeline,
    ruleId: string,
    target: MoveRuleTarget
): IProjectPipeline {
    const items = removeRuleFromPipelineItems([...(pipeline.items || [])], ruleId);
    const ruleItem: IProjectPipelineGroupItem = { type: 'rule', ruleId, id: uuid() };

    if (target.type === 'ungrouped') {
        return { ...pipeline, items: [...items, ruleItem] };
    }

    return {
        ...pipeline,
        items: items.map((item, index) => {
            if (index !== target.itemIndex || item.type !== 'group') return item;
            const group = item as IProjectPipelineGroup;
            return { ...group, items: [...(group.items || []), ruleItem] };
        }),
    };
}

/** Append a rule to the top-level (ungrouped) pipeline items. */
export function addRuleToPipeline(pipeline: IProjectPipeline | undefined, ruleId: string): IProjectPipeline {
    const ruleItem: IProjectPipelineGroupItem = {
        type: 'rule',
        ruleId,
        id: uuid(),
    };

    if (!pipeline) {
        return { ...emptyPipeline(), items: [ruleItem] };
    }

    return {
        ...pipeline,
        open: true,
        items: [...(pipeline.items || []), ruleItem],
    };
}

/** Remove a rule from the pipeline (top-level or nested in a group). */
export function removeRuleFromPipeline(pipeline: IProjectPipeline, ruleId: string): IProjectPipeline {
    return {
        ...pipeline,
        items: removeRuleFromPipelineItems([...(pipeline.items || [])], ruleId),
    };
}

export type PipelineGroupOption = {
    /** Index of the group in `pipelines.items` */
    itemIndex: number;
    id: string | undefined;
    name: string;
};

export function getPipelineGroupOptions(pipelines: IProjectPipeline | undefined): PipelineGroupOption[] {
    return (pipelines?.items || []).flatMap((item, itemIndex) => {
        if (item.type !== 'group') return [];
        const group = item as IProjectPipelineGroup;
        return [{ itemIndex, id: group.id, name: group.name || `Group ${itemIndex + 1}` }];
    });
}

export function findRuleGroupId(pipelines: IProjectPipeline | undefined, ruleId: string | undefined) {
    if (!ruleId || !pipelines?.items) return undefined;
    for (const item of pipelines.items) {
        if (item.type !== 'group') continue;
        const group = item as IProjectPipelineGroup;
        if ((group.items || []).some((groupItem) => groupItem.ruleId === ruleId)) {
            return group.id;
        }
    }
    return undefined;
}
