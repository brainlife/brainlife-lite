import { IApp } from '@/domains/app/App.model';
import { IRule } from '@/domains/rule/Pipeline.model';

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
