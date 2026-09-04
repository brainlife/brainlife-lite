import { describe, expect, it } from 'vitest';
import {
    buildPipelinePath,
    buildProcessEditorPath,
    buildProcessesPath,
    PIPELINE_RULE_ID_PARAM,
    PIPELINE_VIEW_PARAM,
    PROCESS_EDITOR_NODE_ID_PARAM,
    PROCESSES_SELECTED_TASK_IDS_PARAM,
    PROCESSES_SIDE_PANEL_INSTANCE_PARAM,
    pipelineModalSelectionToSearchParams,
    PROCESSES_FILTER_PARAMS,
    processesTableFiltersStateToSearchParams,
    searchParamsToPipelineModalSelection,
    searchParamsToProcessEditorNodeId,
    searchParamsToProcessesTableFiltersState,
} from './ProjectProcessingNavigationContext.helpers';

describe('searchParamsToPipelineModalSelection', () => {
    it('reads prefixed pipeline params and ignores unprefixed keys', () => {
        const params = new URLSearchParams('pipeline_ruleId=rule-1&pipeline_view=summary&ruleId=ignored&view=edit');
        expect(searchParamsToPipelineModalSelection(params)).toEqual({ ruleId: 'rule-1', view: 'summary' });
    });

    it('returns null when prefixed params are missing', () => {
        expect(searchParamsToPipelineModalSelection(new URLSearchParams('ruleId=rule-1&view=summary'))).toBeNull();
    });
});

describe('searchParamsToProcessesTableFiltersState', () => {
    it('reads prefixed process table filters and ignores unprefixed keys', () => {
        const params = new URLSearchParams(
            'processtable_process=proc-1&processtable_app=app-1&process=ignored&datatable_subject=sub-01'
        );
        expect(searchParamsToProcessesTableFiltersState(params)).toEqual({
            process: 'proc-1',
            app: 'app-1',
        });
    });
});

describe('processesTableFiltersStateToSearchParams', () => {
    it('writes prefixed filters and preserves data table and process editor params', () => {
        const prev = new URLSearchParams(
            'datatable_subject=sub-01&processeditor_nodeId=node-1&processtable_process=old'
        );
        const next = processesTableFiltersStateToSearchParams(prev, { process: 'proc-1', status: 'running' });
        expect(next.get('datatable_subject')).toBe('sub-01');
        expect(next.get('processeditor_nodeId')).toBe('node-1');
        expect(next.get(PROCESSES_FILTER_PARAMS.process)).toBe('proc-1');
        expect(next.get(PROCESSES_FILTER_PARAMS.status)).toBe('running');
        expect(next.get('process')).toBeNull();
    });
});

describe('pipelineModalSelectionToSearchParams', () => {
    it('writes prefixed pipeline params without touching other surfaces', () => {
        const prev = new URLSearchParams('datatable_subject=sub-01&processtable_process=proc-1');
        const next = pipelineModalSelectionToSearchParams(prev, { ruleId: 'rule-1', view: 'edit' });
        expect(next.get(PIPELINE_RULE_ID_PARAM)).toBe('rule-1');
        expect(next.get(PIPELINE_VIEW_PARAM)).toBe('edit');
        expect(next.get('datatable_subject')).toBe('sub-01');
        expect(next.get('processtable_process')).toBe('proc-1');
        expect(next.get('ruleId')).toBeNull();
        expect(next.get('view')).toBeNull();
    });
});

describe('searchParamsToProcessEditorNodeId', () => {
    it('reads the prefixed process editor node id', () => {
        expect(searchParamsToProcessEditorNodeId(new URLSearchParams('processeditor_nodeId=node-1'))).toBe('node-1');
        expect(searchParamsToProcessEditorNodeId(new URLSearchParams('processEditorNodeId=node-1'))).toBeNull();
    });
});

describe('buildProcessesPath', () => {
    it('appends prefixed process table filters', () => {
        expect(buildProcessesPath('project-1', { process: 'proc-1', app: 'app-1', status: 'running' })).toBe(
            '/projects/project-1/processing/processes?processtable_status=running&processtable_process=proc-1&processtable_app=app-1'
        );
    });

    it('includes prefixed side panel params', () => {
        expect(buildProcessesPath('project-1', {}, 'instance-1', ['task-a', 'task-b'])).toBe(
            `/projects/project-1/processing/processes?${PROCESSES_SIDE_PANEL_INSTANCE_PARAM}=instance-1&${PROCESSES_SELECTED_TASK_IDS_PARAM}=task-a%2Ctask-b`
        );
    });
});

describe('buildPipelinePath', () => {
    it('appends prefixed pipeline modal params', () => {
        expect(buildPipelinePath('project-1', { ruleId: 'rule-1', view: 'edit' })).toBe(
            `/projects/project-1/processing/pipeline?${PIPELINE_RULE_ID_PARAM}=rule-1&${PIPELINE_VIEW_PARAM}=edit`
        );
    });
});

describe('buildProcessEditorPath', () => {
    it('appends the prefixed process editor node id', () => {
        expect(buildProcessEditorPath('project-1', 'instance-1', { nodeId: 'node-1' })).toBe(
            `/projects/project-1/processing/processes/instance-1/editor?${PROCESS_EDITOR_NODE_ID_PARAM}=node-1`
        );
    });
});
