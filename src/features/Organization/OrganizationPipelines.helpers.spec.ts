import { expect, it } from 'vitest';
import type { IApp } from '@/domains/app/App.model';
import { pipelineSummary, stepFromApp } from './OrganizationPipelines.helpers';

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
