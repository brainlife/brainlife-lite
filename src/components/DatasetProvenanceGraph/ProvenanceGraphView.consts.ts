import { EProvenanceFlowchartType } from './DatasetProvenanceGraph.types';
import DatasetProvenanceGraphEdgeSimple from './DatasetProvenanceGraphEdgeSimple';
import DatasetProvenanceGraphNodeDataset from './DatasetProvenanceGraphNodeDataset';
import DatasetProvenanceGraphNodeOutput from './DatasetProvenanceGraphNodeOutput';
import DatasetProvenanceGraphNodeStorage from './DatasetProvenanceGraphNodeStorage';
import DatasetProvenanceGraphNodeTask from './DatasetProvenanceGraphNodeTask';
import DatasetProvenanceGraphNodeUser from './DatasetProvenanceGraphNodeUser';

export const provenanceFlowchartNodeTypes = {
    [EProvenanceFlowchartType.DATASET]: DatasetProvenanceGraphNodeDataset,
    [EProvenanceFlowchartType.OUTPUT]: DatasetProvenanceGraphNodeOutput,
    [EProvenanceFlowchartType.TASK]: DatasetProvenanceGraphNodeTask,
    [EProvenanceFlowchartType.STORAGE]: DatasetProvenanceGraphNodeStorage,
    [EProvenanceFlowchartType.USER]: DatasetProvenanceGraphNodeUser,
};

export const provenanceFlowchartEdgeTypes = {
    simpleGraphEdge: DatasetProvenanceGraphEdgeSimple,
};
