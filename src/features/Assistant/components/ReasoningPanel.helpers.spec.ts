import { Position } from 'reactflow';
import { describe, expect, it } from 'vitest';
import { EReactPhase, IReasoningStep } from '../contexts/AssistantContext.types';
import { PHASE_META } from './ReasoningPanel.consts';
import { buildGraph, formatElapsed, formatJson, phaseMeta, stepNodeId } from './ReasoningPanel.helpers';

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

describe('stepNodeId', () => {
    it('falls back to the position when a step has no id', () => {
        expect(stepNodeId(step('a', 1), 3)).toBe('a');
        expect(stepNodeId(step('a', 1, { id: undefined }), 3)).toBe('step-3');
    });
});

describe('phaseMeta', () => {
    it('describes a known phase', () => {
        expect(phaseMeta(step('a', 1))).toBe(PHASE_META[EReactPhase.THOUGHT]);
    });

    it('labels a phase this client does not know yet by its name', () => {
        const unknown = step('a', 1, { phase: 'reflection' as EReactPhase });
        expect(phaseMeta(unknown).label).toBe('reflection');
    });
});

describe('formatJson', () => {
    it('indents the value', () => {
        expect(formatJson({ a: 1 })).toBe('{\n  "a": 1\n}');
    });

    it('falls back to a plain string for a value JSON cannot hold', () => {
        const circular: Record<string, unknown> = {};
        circular.self = circular;
        expect(formatJson(circular)).toBe('[object Object]');
    });
});

describe('formatElapsed', () => {
    it.each([
        [0.25, '250ms'],
        [1.5, '1.50s'],
        [59, '59.00s'],
        [75, '1m 15s'],
        // a value that rounds up to the next unit moves to that unit
        [0.9996, '1.00s'],
        [59.999, '1m 0s'],
        [119.6, '2m 0s'],
    ])('formats %d seconds as %s', (seconds, expected) => {
        expect(formatElapsed(seconds)).toBe(expected);
    });

    it('shows nothing for a time that is not a number', () => {
        expect(formatElapsed(NaN)).toBe('');
    });
});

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
