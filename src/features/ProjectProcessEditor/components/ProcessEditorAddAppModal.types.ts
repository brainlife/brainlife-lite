import type { IConfigureAppConfig } from '@/domains/app/ModalFormControlComponent';
import { IApp } from '@/domains/app/App.model';
import type { ProcessGraphDataNode } from '../processEditor.types';

export enum ProcessEditorAddAppStep {
    SELECT_APP = 'SELECT_APP',
    CONFIGURE_SETTINGS = 'CONFIGURE_SETTINGS',
    SELECT_INPUTS = 'SELECT_INPUTS',
    CONFIGURE_OUTPUTS = 'CONFIGURE_OUTPUTS',
}

export const processEditorAddAppSteps = [
    { key: ProcessEditorAddAppStep.SELECT_APP, label: 'Select App' },
    { key: ProcessEditorAddAppStep.CONFIGURE_SETTINGS, label: 'Configure App Settings' },
    { key: ProcessEditorAddAppStep.SELECT_INPUTS, label: 'Select Inputs' },
    { key: ProcessEditorAddAppStep.CONFIGURE_OUTPUTS, label: 'Configure Outputs' },
];

export type ProcessEditorAddAppInputConfig = {
    input: IApp['inputs'][0];
    selectedData: ProcessGraphDataNode[];
};

export type ProcessEditorAddAppOutputConfig = {
    archive: boolean;
    archiveDesc: string;
    annotations: string[];
};

export type ProcessEditorAddAppWizardState = {
    appConfig: IConfigureAppConfig[];
    inputsConfig: ProcessEditorAddAppInputConfig[];
    outputsConfig: ProcessEditorAddAppOutputConfig;
};

export type ProcessEditorAddAppFieldErrors = {
    appConfig?: (string | undefined)[];
    inputsConfig?: (string | undefined)[];
};
