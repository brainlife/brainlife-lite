import { IProv } from '@/domains/dataset/useGetDatasetProvenance';
import { IApp } from '@/domains/app/App.model';
import { IDataset } from '@/domains/dataset/Dataset.model';
import { ITask } from '@/domains/instance/Instance.model';

export enum EProvenanceFlowchartType {
    DATASET = 'dataset',
    OUTPUT = 'outputNode', // output is a reserved word in reactflow, so we have to use outputNode instead
    TASK = 'task',
    STORAGE = 'storage',
    USER = 'user',
}

export enum EProvenanceFlowchartSelected {
    DATASET = 'dataset',
    APP = 'app',
    TASK = 'task',
}

export interface IProvenanceFlowchartNodeData {
    node: IProv['nodes'][0];
    selected: {
        // indicates which node is currently selected in the application (this differs based on whether we're viewing the prov graph from a task vs a dataset for example)
        data: IDataset | IApp | ITask;
        type: EProvenanceFlowchartSelected;
    };
}
