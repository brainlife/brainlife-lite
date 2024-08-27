import { IApp, IAppConfig } from '@/models/App.model';

export interface IAddAppModalConfigureInput {
    input: IApp['inputs'][0];
    selectedDatasetIds: string[];
}

export interface IAddAppModalConfigureOutput {
    notes: string;
    archive: boolean;
    archiveDesc: string;
    tags: string[];
}

export interface IConfigureAppConfig {
    configKey: string;
    config: IAppConfig;
    value: string | boolean | number | undefined | null;
}
