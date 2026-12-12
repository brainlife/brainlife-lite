import type { IConfigureAppConfig } from '@/domains/app/App.model';
import { IApp } from '@/domains/app/App.model';
import type { IRuleInputControl } from '@/domains/rule/Pipeline.model';

export interface IRuleOutputControl {
    includeOutput: boolean;
    outputTagsToAdd: string[]; // automatically adds these tags to output objects
    description: string;
}

export interface IRuleModalConfigureState {
    appConfigs: IConfigureAppConfig[];
    ruleInputSettings: { value: IRuleInputControl; input: IApp['inputs'][0] }[];
    ruleOutputSettings: { value: IRuleOutputControl; output: IApp['outputs'][0] }[];
    globalInputSubjectFilter: string | undefined;
    globalInputSessionFilter: string | undefined;
}

export enum TWizardStep {
    SELECT_APP = 'SELECT_APP',
    CONFIGURE_SETTINGS = 'CONFIGURE_SETTINGS',
    CONFIGURE_INPUTS = 'CONFIGURE_INPUTS',
    CONFIGURE_OUTPUTS = 'CONFIGURE_OUTPUTS',
}

export const steps = [
    { key: TWizardStep.SELECT_APP, label: 'Select App' },
    { key: TWizardStep.CONFIGURE_SETTINGS, label: 'Configure App Settings' },
    { key: TWizardStep.CONFIGURE_INPUTS, label: 'Configure Inputs' },
    { key: TWizardStep.CONFIGURE_OUTPUTS, label: 'Configure Outputs' },
];
