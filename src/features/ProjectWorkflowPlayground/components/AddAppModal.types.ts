import { IApp } from '@/models/App.model';

export interface IAddAppModalConfigureInputs {
    input: IApp['inputs'][0];
    selectedDatasetIds: string[];
}

export interface IAddAppModalConfigureOutputs {
    output: IApp['outputs'][0];
    configs: { archive: boolean; archiveDesc: string; tags: string[] };
}
