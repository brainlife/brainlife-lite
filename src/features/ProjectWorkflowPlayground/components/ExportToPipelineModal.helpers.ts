import { INodeAppData } from '@/components/Flowchart/Flowchart.types';
import { IApp } from '@/models/App.model';
import { ITask } from '@/models/Instance.model';
import { IProjectPipelineRule } from '@/models/Pipeline.model';

export function initEmptyRule(): IProjectPipelineRule {
    return {
        // app tab stuff
        config: {},

        // input tab stuff
        subject_match: '',
        session_match: '',
        extra_datatype_tags: {},
        input_selection: {},
        input_multicount: {},
        input_project_override: {},
        input_subject: {},
        input_session: {},
        input_tags: {},
        input_dataset_tags: {},

        // output tab stuff
        output_tags: {},
        archive: {},
    };
}

export function initRulePropertiesFromAppInputOutputs(app: IApp, node: INodeAppData) {
    const rule: IProjectPipelineRule = initEmptyRule();

    app.inputs.forEach((input) => {
        const inputId = input.id;
        const nodeInput = node.config._inputs?.find((nodeInput) => nodeInput.id === inputId);
        if (!inputId) return;

        if (rule.input_tags && !rule.input_tags[inputId]) rule.input_tags[inputId] = [];
        if (rule.input_subject && !rule.input_subject[inputId]) rule.input_subject[inputId] = null;
        if (rule.input_session && !rule.input_session[inputId]) rule.input_session[inputId] = null;

        if (rule.input_multicount && !rule.input_multicount[inputId]) {
            rule.input_multicount[inputId] = input.multi ? '1' : null;
        }

        if (rule.extra_datatype_tags && !rule.extra_datatype_tags[inputId])
            rule.extra_datatype_tags[inputId] = nodeInput?.datatype_tags || [];
        if (rule.input_selection && rule.input_selection[inputId] === undefined && input.optional)
            rule.input_selection[inputId] = 'ignore';
    });

    app.outputs.forEach((output) => {
        const outputId = output.id;
        if (!outputId) return;

        const defaultDateTag = new Date().toLocaleDateString().toString().replace(/\W/g, '_');
        if (rule.output_tags && !rule.output_tags[outputId]) rule.output_tags[outputId] = [defaultDateTag];
        if (rule.archive && !rule.archive[outputId]) rule.archive[outputId] = { do: output.archive, desc: '' };
    });
    return rule;
}

export function buildRuleConfigFromAppAndTaskConfig(app: IApp, config: ITask['config']) {
    const newConfig: IProjectPipelineRule['config'] = {};

    if (!config || !app.config) return newConfig;
    for (const key in app.config) {
        const appConfigForKey = app.config[key];
        if (appConfigForKey === undefined || appConfigForKey.type === 'input') continue;

        const taskConfigValue = config[key];
        if (taskConfigValue === undefined || taskConfigValue === null) {
            newConfig[key] = app.config[key].default;
        } else {
            newConfig[key] = config[key];
        }
    }

    return newConfig;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function removeUndefinedOrNullProperties(obj: any) {
    for (const key in obj) {
        if (obj[key] === undefined || obj[key] === null) delete obj[key];
    }

    return obj;
}
