import { describe, expect, it } from 'vitest';
import { buildCreateAppTask } from './ProcessEditorAddAppModal.helpers.build';
import type { IApp } from '@/domains/app/App.model';
import type { IInstance, ITaskOutput } from '@/domains/instance/Instance.model';
import type { IProject } from '@/domains/project/Project.model';
import type { ProcessGraphDataNode } from '@/domains/instance/ProcessGraph.model';

function build(outputs: ITaskOutput[], multi = false) {
    const input = {
        id: 'data',
        multi,
        datatype: { _id: 'dt', files: [{ id: 'data', filename: 'data.nwb', required: true }] },
    };
    return buildCreateAppTask({
        selectedApp: {
            _id: 'app',
            name: 'Inspect',
            github: 'test/inspect',
            inputs: [input],
            outputs: [],
        } as unknown as IApp,
        inputsConfig: [
            {
                input,
                selectedData: outputs.map(
                    (output) =>
                        ({
                            producerTaskId: 'stage',
                            output,
                        }) as ProcessGraphDataNode
                ),
            },
        ],
        appConfig: [{ configKey: 'input', config: { type: 'input', input_id: 'data', file_id: 'data' }, value: '' }],
        outputsConfig: { archive: false, archiveDesc: '', annotations: [] },
        tasksById: new Map(),
        project: { _id: 'project', group_id: 10 } as IProject,
        instance: { _id: 'instance' } as IInstance,
    });
}

describe('reference app submissions', () => {
    it('passes a single-file provider URL and reference provenance', () => {
        const source = { type: 'remote' as const, provider: 'dandi', url: 'https://example.org/data.nwb' };
        const task = build([{ id: 'data', source, dataset_id: 'dataset' }]);
        expect(task.config?.input).toBe(source.url);
        expect(task.deps_config).toEqual([{ task: 'stage', mode: 'reference' }]);
        expect(task.config?._inputs?.[0].source).toEqual(source);
    });
    it('prefers the store URI and supports multiple inputs without staging subdirs', () => {
        const source = {
            type: 'remote' as const,
            provider: 's3-project',
            files: {
                data: { type: 's3-prefix', uri: 's3://bucket/store/', url: 'https://example.org/store/' },
            },
        };
        const task = build(
            [
                { id: 'data', source },
                { id: 'data', source },
            ],
            true
        );
        expect(task.config?.input).toEqual(['s3://bucket/store/', 's3://bucket/store/']);
        expect(task.deps_config).toEqual([{ task: 'stage', mode: 'reference' }]);
    });
    it('rejects a missing per-file mapping instead of submitting a different object', () => {
        expect(() =>
            build([
                {
                    id: 'data',
                    source: {
                        type: 'remote',
                        provider: 's3-project',
                        url: 'https://example.org/wrong',
                        files: { other: { url: 'https://example.org/other' } },
                    },
                },
            ])
        ).toThrow('missing a URL');
    });
    it('rejects a remote input without access', () => {
        expect(() => build([{ id: 'data', source: { type: 'remote', provider: 'dandi' } }])).toThrow('missing a URL');
    });
    it('preserves filesystem transfer if one dependency contains both output kinds', () => {
        const task = build(
            [
                { id: 'remote', source: { type: 'remote', provider: 'dandi', url: 'https://example.org/data' } },
                { id: 'local', subdir: 'output' },
            ],
            true
        );
        expect(task.deps_config).toEqual([{ task: 'stage', mode: 'filesystem', subdirs: ['output'] }]);
        expect(task.config?.input).toEqual(['https://example.org/data', '../stage/output/data.nwb']);
    });
});

describe('number settings', () => {
    function buildWithSetting(value: string | number, optional = false) {
        return buildCreateAppTask({
            selectedApp: {
                _id: 'app',
                name: 'Profiles',
                github: 'test/profiles',
                inputs: [],
                outputs: [],
            } as unknown as IApp,
            inputsConfig: [],
            appConfig: [{ configKey: 'numnodes', config: { type: 'number', optional }, value }],
            outputsConfig: { archive: false, archiveDesc: '', annotations: [] },
            tasksById: new Map(),
            project: { _id: 'project', group_id: 10 } as IProject,
            instance: { _id: 'instance' } as IInstance,
        });
    }
    it('sends a number the learner typed as a number, not text', () => {
        expect(buildWithSetting('100').config?.numnodes).toBe(100);
        expect(buildWithSetting('0.25').config?.numnodes).toBe(0.25);
    });
    it('keeps a default that is already a number', () => {
        expect(buildWithSetting(200).config?.numnodes).toBe(200);
    });
    it('leaves an emptied optional number unset instead of sending 0', () => {
        expect(buildWithSetting('', true).config?.numnodes).toBeUndefined();
    });
    it('treats whitespace-only text in an optional number as empty', () => {
        expect(buildWithSetting('  ', true).config?.numnodes).toBeUndefined();
    });
    it('rejects an emptied required number', () => {
        expect(() => buildWithSetting('')).toThrow('Missing required field: numnodes');
    });
    it('rejects whitespace-only text in a required number', () => {
        expect(() => buildWithSetting('  ')).toThrow('Missing required field: numnodes');
    });
});
