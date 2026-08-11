import { IConfigureAppConfig } from '@/features/ProjectPlayground/components/AddAppModal.types';
import { IApp } from '@/models/App.model';

export interface IRuleInputControl {
    filterByExtraDatatypeTags: string[]; // maps to extra_datatype_tags, filter by extra datatype tags
    // maps to input_selection, elect to ignore input (only for optional values, though that's only enforced on the FE right now)
    // This is really counterintuitive but basically the backend expects either: boolean = use the input, "ignore" = don't use the input
    includeInput: boolean;
    inputMultiCount: number | undefined;
    inputProjectOverride: string | undefined; // source project override for this input
    inputSubject: string | undefined; // constrain to using just one subject
    inputSession: string | undefined; // constrain to using just one session
    filterByTags: string[]; // maps to input_tags, filter by object tags
}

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
