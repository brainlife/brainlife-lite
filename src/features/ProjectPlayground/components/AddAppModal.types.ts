import { IApp, IAppConfig } from '@/models/App.model';
import { IPlaygroundData } from '../hooks/useGetPlaygroundData';

export interface IAddAppModalConfigureInput {
    input: IApp['inputs'][0];
    selectedPlaygroundData: IPlaygroundData[];
}

export interface IAddAppModalConfigureOutput {
    notes: string;
    archive: boolean;
    archiveDesc: string;
    annotations: string[];
}

export interface IConfigureAppConfig {
    configKey: string;
    config: IAppConfig;
    value: string | boolean | number | undefined | null;
}

export interface IAddAppModalConfigureState {
    appConfig: IConfigureAppConfig[];
    inputsConfig: IAddAppModalConfigureInput[];
    outputsConfig: IAddAppModalConfigureOutput;
}

export enum TAppWizardStep {
    SELECT_APP = 'SELECT_APP',
    SELECT_INPUTS = 'SELECT_INPUTS',
    CONFIGURE_SETTINGS = 'CONFIGURE_SETTINGS',
    CONFIGURE_OUTPUTS = 'CONFIGURE_OUTPUTS',
}

export const steps = [
    { key: TAppWizardStep.SELECT_APP, label: 'Select App' },
    { key: TAppWizardStep.CONFIGURE_SETTINGS, label: 'Configure App Settings' },
    { key: TAppWizardStep.SELECT_INPUTS, label: 'Select Inputs' },
    { key: TAppWizardStep.CONFIGURE_OUTPUTS, label: 'Configure Outputs' },
];
