/** Avoid `:` / `.` in node ids — ELK port parsing and React Flow selectors are brittle with them */
export const APP_NODE_ID_PREFIX = 'app_';
export const DATA_NODE_ID_PREFIX = 'data_';

export const PROCESS_EDITOR_APP_NODE_TYPE = 'ProcessEditorAppNode';
export const PROCESS_EDITOR_DATA_NODE_TYPE = 'ProcessEditorDataNode';
export const PROCESS_EDITOR_EDGE_TYPE = 'ProcessEditorEdge';

export const APP_NODE_WIDTH = 300;
export const APP_NODE_HEIGHT = 300;

export const DATA_NODE_WIDTH = 220;
export const DATA_NODE_HEIGHT = 150;

export function sanitizeIdPart(value: string): string {
    return value.replace(/[:.]/g, '_');
}

export function getAppNodeId(taskId: string): string {
    return `${APP_NODE_ID_PREFIX}${sanitizeIdPart(taskId)}`;
}

export function getDataNodeId(producerTaskId: string, outputId: string): string {
    return `${DATA_NODE_ID_PREFIX}${sanitizeIdPart(producerTaskId)}_${sanitizeIdPart(outputId)}`;
}
