import { INodeData, IPipelineNodeHandle } from '@/components/Flowchart/Flowchart.types';

/** Avoid `:` / `.` in node ids — ELK port parsing and React Flow selectors are brittle with them */
export const APP_NODE_ID_PREFIX = 'app_';
export const GROUP_NODE_ID_PREFIX = 'grp_';

export const PIPELINE_EDGE_TYPE = 'PipelineEdge';
export const PIPELINE_GROUP_NODE_TYPE = 'PipelineGroupNode';

export type IPipelineGroupNodeData = INodeData & {
    groupId: string;
    groupName: string;
    ruleCount: number;
    activeCount: number;
    expanded: boolean;
    /** Optional accent color from `project.pipelines` */
    color?: string;
    /** One handle per incident inter-group edge; positions come from ELK port layout */
    handles?: IPipelineNodeHandle[];
    onToggleExpanded?: () => void;
};

/** Layout footprint for rounded-square app nodes (name rendered inside) */
export const APP_NODE_WIDTH = 300;
export const APP_NODE_HEIGHT = 330;

export const GROUP_NODE_WIDTH = 520;
export const GROUP_NODE_HEIGHT = 340;

export type PipelineGraphToReactFlowOptions = {
    onToggleGroupExpanded?: (groupId: string) => void;
};
