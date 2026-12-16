import { Position } from 'reactflow';
import { describe, expect, it } from 'vitest';
import { EReactPhase, IReasoningStep } from '@/domains/assistant/Assistant.model';
import { buildGraph } from './ReasoningGraph.helpers';

const step = (id: string, iteration: number, extra: Partial<IReasoningStep> = {}): IReasoningStep => ({
    id,
    phase: EReactPhase.THOUGHT,
    content: id,
    tool_name: null,
    tool_arguments: null,
    tool_result: null,
    considered_tools: null,
    iteration,
    start_time: 0,
    elapsed_time: 0,
    ...extra,
});

const stepNode = (graph: ReturnType<typeof buildGraph>, id: string) => graph.nodes.find((node) => node.id === id)!;
const edgeIds = (graph: ReturnType<typeof buildGraph>) => graph.edges.map((edge) => edge.id);

describe('buildGraph layout', () => {
    it('gives each iteration a column and stacks its steps', () => {
        const graph = buildGraph([step('a', 1), step('b', 1), step('c', 2)], true);

        expect(stepNode(graph, 'a').position.x).toBe(stepNode(graph, 'b').position.x);
        expect(stepNode(graph, 'b').position.y).toBeGreaterThan(stepNode(graph, 'a').position.y);
        expect(stepNode(graph, 'c').position.x).toBeGreaterThan(stepNode(graph, 'a').position.x);
        expect(stepNode(graph, 'c').position.y).toBe(stepNode(graph, 'a').position.y);
    });

    it('keeps a column for an iteration that reappears after another', () => {
        const graph = buildGraph([step('a', 1), step('b', 2), step('c', 1)], true);
        expect(stepNode(graph, 'c').position.x).toBe(stepNode(graph, 'a').position.x);
    });

    it('adds a band per iteration, tall enough for its steps', () => {
        const graph = buildGraph([step('a', 1), step('b', 1), step('c', 2)], true);
        const bands = graph.nodes.filter((node) => node.type === 'iterationBand');

        expect(bands.map((band) => band.id)).toEqual(['band-1', 'band-2']);
        expect(bands[0].data.height).toBeGreaterThan(bands[1].data.height);
        expect(bands.map((band) => band.data.odd)).toEqual([false, true]);
    });

    it('connects across columns from the side and within a column from top to bottom', () => {
        const graph = buildGraph([step('a', 1), step('b', 1), step('c', 2)], true);

        expect(stepNode(graph, 'a').sourcePosition).toBe(Position.Bottom);
        expect(stepNode(graph, 'b').sourcePosition).toBe(Position.Right);
        expect(stepNode(graph, 'c').targetPosition).toBe(Position.Left);
        expect(stepNode(graph, 'b').targetPosition).toBe(Position.Top);
    });

    it('carries the step as plain data', () => {
        const first = step('a', 1);
        expect(stepNode(buildGraph([first], true), 'a').data).toEqual({ step: first });
    });
});

describe('buildGraph edges', () => {
    it('chains the steps in order', () => {
        const graph = buildGraph([step('a', 1), step('b', 1), step('c', 2)], true);
        expect(graph.edges.map((edge) => [edge.source, edge.target])).toEqual([
            ['a', 'b'],
            ['b', 'c'],
        ]);
    });

    it('animates only the last edge while still running', () => {
        const steps = [step('a', 1), step('b', 1), step('c', 1)];
        expect(buildGraph(steps, false).edges.map((edge) => edge.animated)).toEqual([false, true]);
        expect(buildGraph(steps, true).edges.map((edge) => edge.animated)).toEqual([false, false]);
    });

    const dataSteps = (argument: unknown) => [
        step('a', 1, { tool_result: { entry: 'P22303-isoform' } }),
        step('b', 1),
        step('c', 2, { tool_arguments: { accession: argument } }),
    ];

    it('links a step that reuses an earlier result', () => {
        expect(edgeIds(buildGraph(dataSteps('P22303-isoform'), true))).toContain('data-0-2');
    });

    it('compares non-string arguments by their JSON', () => {
        const steps = [
            step('a', 1, { tool_result: { ids: [100000, 200000] } }),
            step('b', 1),
            step('c', 1, { tool_arguments: { ids: [100000, 200000] } }),
        ];
        expect(edgeIds(buildGraph(steps, true))).toContain('data-0-2');
    });

    it('ignores short values, which match by coincidence', () => {
        expect(edgeIds(buildGraph(dataSteps('P223'), true))).not.toContain('data-0-2');
    });

    it('ignores values that are not in the result', () => {
        expect(edgeIds(buildGraph(dataSteps('Q99999-other'), true))).not.toContain('data-0-2');
    });

    it('does not duplicate the chain edge for adjacent steps', () => {
        const steps = [
            step('a', 1, { tool_result: { entry: 'P22303-isoform' } }),
            step('b', 1, { tool_arguments: { accession: 'P22303-isoform' } }),
        ];
        expect(edgeIds(buildGraph(steps, true))).toEqual(['chain-0']);
    });
});
