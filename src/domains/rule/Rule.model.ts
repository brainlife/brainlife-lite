import { IApp, IAppWithInputOutputDatatypes } from '@/domains/app/App.model';
import { ETaskStatus } from '@/domains/task/Task.model';

export type IRuleWithPopulatedAppAndInputOutputDatatypes = Omit<IRule, 'app'> & {
    app: IAppWithInputOutputDatatypes;
};

/** Set on a copy of a lab's or center's standard pipeline step; only warehouse's sync changes the copy. */
export interface IRuleManaged {
    pipeline: string;
    step: string;
    version: number;
    organization: string;
    paused_by?: string;
    paused_date?: string;
}

export interface IRule {
    managed?: IRuleManaged;
    active?: boolean;
    app?: string | IApp;
    branch?: string;
    /**
     * The property is a flat key value pair that simply represents which app configs were assigned
     * values. When a task is spawned from this rule, the task will inherit the config from this rule
     */
    config?: { [key: string]: string | number | boolean };
    create_date?: string;
    extra_datatype_tags?: {
        [key: string]: string[];
    };
    handle_date?: string;
    input_multicount?: { [key: string]: number | null };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- values are null or a project id; the rule edit form types the override as string | undefined, so a precise type would force a null-to-undefined conversion that changes the saved payload
    input_project_override?: { [key: string]: any };
    // false unintuitively means that the input is to be used, "ignore" means to skip
    input_selection?: { [key: string]: 'ignore' | false };
    input_session?: { [key: string]: string | null };
    input_subject?: { [key: string]: string | null };
    input_tags?: { [key: string]: string[] };
    name?: string;
    archive?: {
        [key: string]: {
            do?: boolean;
            desc?: string;
        };
    };
    output_tags?: {
        [key: string]: string[];
    };
    project?: string;
    removed?: boolean;
    session_match?: string;
    stats?: {
        counts?: {
            waiting?: number;
            requested?: number;
            failed?: number;
            finished?: number;
            stopped?: number;
            running?: number;
            archived?: number;
        };
        tasks?: {
            [key in ETaskStatus]?: number;
        };
    };
    subject_match?: string;
    update_date?: string;
    user_id?: string;
    __v?: number;
    _id?: string;
}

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
