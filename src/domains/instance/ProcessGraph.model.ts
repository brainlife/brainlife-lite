import { IDataType } from '@/domains/datatype/Datatype.model';
import { ETaskStatus } from '@/domains/task/Task.model';
import { IDataset } from '@/domains/dataset/Dataset.model';
import { ITask, ITaskOutput } from '@/domains/instance/Instance.model';

/** Unused staged data vs consumed staged input vs app-produced derivative */
export type ProcessDataNodeRole = 'staging' | 'input' | 'output';

export type ProcessEditorNodeHandle = {
    id: string;
    type: 'source' | 'target';
    top: number;
};

export type ProcessGraphAppNode = {
    id: string;
    kind: 'app';
    taskId: string;
    appId: string;
    status?: ETaskStatus;
    status_msg?: string;
    service?: string;
};

export type ProcessGraphDataNode = {
    id: string;
    kind: 'data';
    role: ProcessDataNodeRole;
    producerTaskId: string;
    outputId: string;
    datatypeId?: string;
    datatypeTags: string[];
    annotations: string[];
    datasetId?: string;
    subject?: string;
    session?: string;
    isArchived: boolean;
    shouldValidate: boolean;
    shouldArchive: boolean;
    producerStatus?: ETaskStatus;
    validatorTaskId?: string;
    validatorStatus?: ETaskStatus;
    archiveTaskId?: string;
    archiveStatus?: ETaskStatus;
    secondaryArchiveTaskId?: string;
    secondaryArchiveStatus?: ETaskStatus;
    datatype?: IDataType;
    dataset?: IDataset;
    output: ITaskOutput;
};

export type ProcessGraphNode = ProcessGraphAppNode | ProcessGraphDataNode;

export type ProcessGraphEdge = {
    id: string;
    sourceNodeId: string;
    targetNodeId: string;
    datatypeId?: string;
    datatypeTags: string[];
    annotations: string[];
    datatypeName?: string;
    color: string;
};

export type ProcessGraph = {
    nodes: ProcessGraphNode[];
    edges: ProcessGraphEdge[];
};

export type IProcessEditorAppNodeData = {
    task: ITask;
    appId: string;
    handles?: ProcessEditorNodeHandle[];
};

export type IProcessEditorDataNodeData = {
    role: ProcessDataNodeRole;
    producerTaskId: string;
    outputId: string;
    datatypeId?: string;
    datatypeTags: string[];
    annotations: string[];
    datasetId?: string;
    subject?: string;
    session?: string;
    isArchived: boolean;
    shouldValidate: boolean;
    shouldArchive: boolean;
    producerStatus?: ETaskStatus;
    validatorTaskId?: string;
    validatorStatus?: ETaskStatus;
    archiveTaskId?: string;
    archiveStatus?: ETaskStatus;
    secondaryArchiveTaskId?: string;
    secondaryArchiveStatus?: ETaskStatus;
    datatype?: IDataType;
    dataset?: IDataset;
    output: ITaskOutput;
    handles?: ProcessEditorNodeHandle[];
};

export type IProcessEditorEdgeData = {
    sourceId: string;
    targetId: string;
    datatypeId?: string;
    datatypeName?: string;
    color: string;
    bendPoints?: { x: number; y: number }[];
};
