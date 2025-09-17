import { IApp, IAppConfig } from '@/models/App.model';
import { ITaskData } from '../../ProjectPlayground/components/ProjectProcessingPlayground.types';

export interface IAddAppModalConfigureInput {
    input: IApp['inputs'][0];
    selectedTaskData: ITaskData[];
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
