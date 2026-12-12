import { IInstance } from './Instance.model';

export function isAutomation(instance: IInstance) {
    return instance.config?.rule_subject !== undefined;
}

export const PROCESS_EDITOR_NODE_ID_PARAM = 'processeditor_nodeId';

export function buildProcessEditorPath(projectId: string, instanceId: string, options?: { nodeId?: string }): string {
    const pathname = `/projects/${projectId}/processing/processes/${instanceId}/editor`;
    const search = options?.nodeId ? `?${PROCESS_EDITOR_NODE_ID_PARAM}=${encodeURIComponent(options.nodeId)}` : '';
    return `${pathname}${search}`;
}
