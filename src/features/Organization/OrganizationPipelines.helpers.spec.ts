import { expect, it } from 'vitest';
import type { IApp } from '@/domains/app/App.model';
import {
    parseTagList,
    pipelineSummary,
    stepConfigList,
    stepFromApp,
    stepIoLocked,
    withStepConfig,
    withStepIo,
} from './OrganizationPipelines.helpers';

it('builds a step from an App: default settings, required inputs, archived outputs, no project', () => {
    const app = {
        _id: 'a1',
        name: 'MRIQC',
        github_branch: '1.2',
        config: { fd: { type: 'number', default: 0.5 } },
        inputs: [{ id: 't1', datatype: 'dt1', optional: false, multi: false, datatype_tags: [] }],
        outputs: [{ id: 'qc', datatype: 'dt2', archive: true, datatype_tags: [] }],
    } as unknown as IApp;
    const step = stepFromApp(app);
    expect(step).toMatchObject({ name: 'MRIQC', app: 'a1', branch: '1.2' });
    expect(step).not.toHaveProperty('project');
    expect(step).not.toHaveProperty('step');
    expect(Object.keys(step.archive ?? {})).toEqual(['qc']);
});

it('summarizes a pipeline row', () => {
    expect(pipelineSummary({ rules: [1], active: true })).toBe('1 step');
    expect(pipelineSummary({ rules: [1, 2], active: false, last_error: 'robot unavailable' })).toBe(
        '2 steps · paused · not running: its robot account is unavailable'
    );
});

it('locks inputs and outputs only once a step is saved', () => {
    expect(stepIoLocked({ app: 'a1' })).toBe(false);
    expect(stepIoLocked({ app: 'a1', step: 's0000abcd' })).toBe(true);
});

it('changes one App setting, storing a typed number as a number', () => {
    const step = { app: 'a1', config: { fd: 0.5, mode: 'fast' } };
    expect(withStepConfig(step, 'fd', '0.2', 'number').config).toEqual({ fd: 0.2, mode: 'fast' });
    expect(withStepConfig(step, 'fd', '', 'number').config?.fd).toBe('');
    expect(withStepConfig(step, 'mode', 'slow', 'string').config).toEqual({ fd: 0.5, mode: 'slow' });
    expect(withStepConfig(step, 'on', true).config?.on).toBe(true);
    expect(step.config).toEqual({ fd: 0.5, mode: 'fast' });
});

it('sets and clears a per-input or per-output field', () => {
    const step = { app: 'a1', input_tags: { t1: ['old'] } };
    expect(withStepIo(step, 'input_tags', 't1', ['a', '!b']).input_tags).toEqual({ t1: ['a', '!b'] });
    expect(withStepIo(step, 'input_tags', 't1', []).input_tags).toEqual({});
    expect(withStepIo(step, 'input_multicount', 't1', undefined).input_multicount).toEqual({});
    expect(withStepIo(step, 'archive', 'qc', { do: true }).archive).toEqual({ qc: { do: true } });
    expect(step.input_tags).toEqual({ t1: ['old'] });
});

it('reads a comma-separated tag list', () => {
    expect(parseTagList(' a, b ,,c ')).toEqual(['a', 'b', 'c']);
    expect(parseTagList('')).toEqual([]);
});

it("lists an App's settings with the step's values, without inputs or per-task picks", () => {
    const app = {
        _id: 'a1',
        github_branch: 'main',
        config: {
            fd: { type: 'number', default: 0.5 },
            mode: { type: 'string', default: 'fast' },
            t1: { type: 'input' },
        },
        inputs: [],
        outputs: [],
    } as unknown as IApp;
    const list = stepConfigList(app, { app: 'a1', config: { fd: 0.9 } });
    expect(Object.fromEntries(list.map((c) => [c.configKey, c.value]))).toEqual({ fd: 0.9, mode: 'fast' });
});
