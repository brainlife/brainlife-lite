import { IApp } from '@/models/App.model';
import { ITask, ITaskConfig } from '@/models/Instance.model';
import { IRule } from '@/models/Pipeline.model';

export function initEmptyRule(): IRule {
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

        // output tab stuff
        output_tags: {},
        archive: {},
    };
}

export function buildRule(
    ruleName: string,
    projectId: string,
    app: IApp,
    taskConfig: ITaskConfig,
    inputSettings: {
        id?: string;
        extra_datatype_tags?: string[];
        input_selection?: boolean;
        input_multicount?: number | undefined;
        input_project_override?: string | undefined;
        input_subject?: string | undefined;
        input_session?: string | undefined;
        input_tags?: string[];
    }[],
    outputSettings: {
        id?: string;
        output_tags?: string[];
        archive?: boolean;
        desc?: string;
    }[],
    subjectMatch?: string,
    sessionMatch?: string
) {
    const rule: IRule = {
        ...initRulePropertiesFromAppInputOutputs(app, inputSettings, outputSettings),
        subject_match: subjectMatch || '',
        session_match: sessionMatch || '',
        app: app._id,
        name: ruleName,
        branch: app.github_branch,
        project: projectId,
        config: buildRuleConfigFromAppAndTaskConfig(app, taskConfig),
    };
    removeUndefinedOrNullProperties(rule.input_subject);
    removeUndefinedOrNullProperties(rule.input_project_override);
    removeUndefinedOrNullProperties(rule.input_session);

    return rule;
}

export function initRulePropertiesFromAppInputOutputs(
    app: IApp,
    taskConfigInputs: {
        id?: string;
        extra_datatype_tags?: string[];
        input_selection?: boolean;
        input_multicount?: number | undefined;
        input_project_override?: string | undefined;
        input_subject?: string | undefined;
        input_session?: string | undefined;
        input_tags?: string[];
    }[],
    taskConfigOutputs: {
        id?: string;
        output_tags?: string[];
        archive?: boolean;
        desc?: string;
    }[]
) {
    const rule: IRule = initEmptyRule();
    updateRuleWithInputs(rule, app, taskConfigInputs);
    updateRuleWithOutputs(rule, app, taskConfigOutputs);
    return rule;
}

// modifies the original rule object
export function updateRuleWithInputs(
    rule: IRule,
    app: IApp,
    updatedTaskConfigInputs: {
        id?: string;
        extra_datatype_tags?: string[];
        input_selection?: boolean;
        input_multicount?: number | undefined;
        input_project_override?: string | undefined;
        input_subject?: string | undefined;
        input_session?: string | undefined;
        input_tags?: string[];
    }[]
) {
    app.inputs.forEach((input) => {
        const inputId = input.id;
        const taskInput = updatedTaskConfigInputs?.find((aTaskInput) => aTaskInput.id === inputId);
        if (!inputId || !taskInput) return;

        if (rule.input_tags) {
            rule.input_tags[inputId] = taskInput.input_tags ? taskInput.input_tags : [];
        }

        if (rule.input_subject) {
            rule.input_subject[inputId] = taskInput.input_subject ? taskInput.input_subject : null;
        }

        if (rule.input_session) {
            rule.input_session[inputId] = taskInput.input_session ? taskInput.input_session : null;
        }

        if (rule.input_multicount) {
            if (input.multi) {
                rule.input_multicount[inputId] =
                    taskInput.input_multicount !== undefined ? taskInput.input_multicount : 1;
            } else {
                rule.input_multicount[inputId] = null;
            }
        }

        if (rule.extra_datatype_tags) {
            rule.extra_datatype_tags[inputId] = taskInput.extra_datatype_tags ? taskInput.extra_datatype_tags : [];
        }

        if (rule.input_selection) {
            // this is weird... but the BE expects this to be either true/false (use) or "ignore" (dont use)
            rule.input_selection[inputId] = taskInput.input_selection ? false : 'ignore';
        }

        if (rule.input_project_override) {
            rule.input_project_override[inputId] = taskInput.input_project_override
                ? taskInput.input_project_override
                : null;
        }
    });

    return rule;
}

export function updateRuleWithOutputs(
    rule: IRule,
    app: IApp,
    updatedTaskConfigOutputs: {
        id?: string;
        output_tags?: string[];
        archive?: boolean;
        desc?: string;
    }[]
) {
    app.outputs.forEach((output) => {
        const outputId = output.id;
        const taskOutput = updatedTaskConfigOutputs?.find((aTaskOutput) => aTaskOutput.id === outputId);
        if (!outputId || !taskOutput) return;

        const defaultDateTag = new Date().toLocaleDateString().toString().replace(/\W/g, '_');

        if (rule.output_tags) {
            rule.output_tags[outputId] =
                taskOutput.output_tags && taskOutput.output_tags.length > 0 ? taskOutput.output_tags : [defaultDateTag];
        }

        if (rule.archive) {
            rule.archive[outputId] = {
                do: taskOutput.archive !== undefined ? taskOutput.archive : false,
                desc: taskOutput.desc ? taskOutput.desc : '',
            };
        }
    });
}

export function buildRuleConfigFromAppAndTaskConfig(app: IApp, config: ITask['config']) {
    const newConfig: IRule['config'] = {};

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
