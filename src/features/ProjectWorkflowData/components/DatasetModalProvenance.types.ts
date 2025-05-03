import { IProv } from '@/hooks/useGetDatasetProvenance';
import { IApp } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { ITask } from '@/models/Instance.model';

export enum EProvenanceFlowchartType {
    DATASET = 'dataset',
    OUTPUT = 'outputNode', // output is a reserved word in reactflow, so we have to use outputNode instead
    TASK = 'task',
    STORAGE = 'storage',
}

export enum EProvenanceFlowchartSelected {
    DATASET = 'dataset',
    APP = 'app',
    TASK = 'task',
}

export interface IProvenanceFlowchartNodeData {
    node: IProv['nodes'][0];
    selected: {
        data: IDataset | IApp | ITask;
        type: EProvenanceFlowchartSelected;
    };
}
