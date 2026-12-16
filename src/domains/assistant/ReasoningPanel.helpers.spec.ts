import { describe, expect, it } from 'vitest';
import { EReactPhase, IReasoningStep } from './Assistant.model';
import { PHASE_META } from './ReasoningPanel.consts';
import { formatElapsed, formatJson, phaseMeta, stepNodeId } from './ReasoningPanel.helpers';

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
