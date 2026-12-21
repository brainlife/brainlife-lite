import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { PipelineGraph, PipelineGraphGroup } from '@/domains/pipeline/PipelineGraph.model';
import type { IRule } from '@/domains/rule/Rule.model';
import { buildPipelineGraph } from '@/features/ProjectProcessingPipeline/Graph/pipelineGraph.graph';
import { pipelineGraphToCanvas } from './usePipelineGraph.canvas';
import usePipelineGraph from './usePipelineGraph';

vi.mock('@/features/ProjectProcessingPipeline/Graph/pipelineGraph.graph', () => ({ buildPipelineGraph: vi.fn() }));
vi.mock('./usePipelineGraph.canvas', () => ({
    pipelineGraphToCanvas: vi.fn(() => new Promise(() => undefined)),
}));

const graphWithGroups = (groups: PipelineGraphGroup[]): PipelineGraph => ({
    nodes: [],
    edges: [],
    groups,
    listEntries: [],
});

const settings = { showInactiveAutomations: true };
const rules: IRule[] = [];

function renderWithGroups(groups: PipelineGraphGroup[]) {
    vi.mocked(buildPipelineGraph).mockReturnValue(graphWithGroups(groups));
    return renderHook(({ rules }) => usePipelineGraph(rules, undefined, settings), {
        initialProps: { rules },
    });
}

describe('usePipelineGraph expanded groups', () => {
    it('expands a sole group and single-rule groups on the first render', () => {
        const { result } = renderWithGroups([
            { id: 'a', name: 'A', ruleIds: ['r1', 'r2'] },
            { id: 'b', name: 'B', ruleIds: ['r3'] },
        ]);

        expect([...result.current.expandedGroupIds]).toEqual(['b']);
    });

    it('expands the only group with rules when another group is empty', () => {
        const { result } = renderWithGroups([
            { id: 'a', name: 'A', ruleIds: ['r1', 'r2'] },
            { id: 'empty', name: 'Empty', ruleIds: [] },
        ]);

        expect([...result.current.expandedGroupIds]).toEqual(['a']);
    });

    it('lays out once, with the auto-expanded groups already applied', () => {
        vi.mocked(pipelineGraphToCanvas).mockClear();
        renderWithGroups([{ id: 'a', name: 'A', ruleIds: ['r1', 'r2'] }]);

        expect(pipelineGraphToCanvas).toHaveBeenCalledTimes(1);
        expect([...vi.mocked(pipelineGraphToCanvas).mock.calls[0][2]]).toEqual(['a']);
    });

    it('drops expanded groups that no longer exist when the rules change', () => {
        const { result, rerender } = renderWithGroups([
            { id: 'a', name: 'A', ruleIds: ['r1', 'r2'] },
            { id: 'b', name: 'B', ruleIds: ['r3', 'r4'] },
        ]);
        act(() => result.current.toggleGroupExpanded('a'));
        act(() => result.current.toggleGroupExpanded('b'));
        expect(new Set(result.current.expandedGroupIds)).toEqual(new Set(['a', 'b']));

        vi.mocked(buildPipelineGraph).mockReturnValue(
            graphWithGroups([
                { id: 'b', name: 'B', ruleIds: ['r3', 'r4'] },
                { id: 'c', name: 'C', ruleIds: ['r5', 'r6'] },
            ])
        );
        rerender({ rules: [] });

        expect([...result.current.expandedGroupIds]).toEqual(['b']);
    });

    it('keeps a group the user collapsed collapsed when the graph does not change', () => {
        const { result, rerender } = renderWithGroups([
            { id: 'a', name: 'A', ruleIds: ['r1', 'r2'] },
            { id: 'b', name: 'B', ruleIds: ['r3'] },
        ]);
        act(() => result.current.toggleGroupExpanded('b'));
        rerender({ rules });

        expect(result.current.expandedGroupIds.has('b')).toBe(false);
    });
});
