import { describe, expect, it } from 'vitest';
import { buildProcessEditorPath, PROCESS_EDITOR_NODE_ID_PARAM } from './instance.helpers';

describe('buildProcessEditorPath', () => {
    it('appends the prefixed process editor node id', () => {
        expect(buildProcessEditorPath('project-1', 'instance-1', { nodeId: 'node-1' })).toBe(
            `/projects/project-1/processing/processes/instance-1/editor?${PROCESS_EDITOR_NODE_ID_PARAM}=node-1`
        );
    });
});
