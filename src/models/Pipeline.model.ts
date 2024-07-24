/* eslint-disable @typescript-eslint/no-explicit-any */
import { IApp } from './App.model';

export interface IProjectPipelineGroup {
    type?: string; // in brainlife-lite, this should always be group. However, in the original you can make a rule.
    name?: string;
    items?: {
        type?: string; // technically this should always be rule
        ruleId?: string;
        rule?: IProjectPipelineRule; // this property is only added in the client in order to exapnd out the rule
        id?: string;
    }[];
    open?: boolean;
    color?: string;
    id?: string;
    _id?: string; // generated on the FRONTEND via UUID!!!
    isDraft?: string; // differentiates between playground and automatic pipelines
}

export interface IProjectPipeline {
    _id?: string;
    type?: string; // this should always be group as this is the container for all the pipeline items
    name?: string;
    open?: boolean;
    color?: string;
    items?: IProjectPipelineGroup[];
}

export interface IProjectPipelineRule {
    active?: boolean;
    app?: string | IApp;
    acrhive?: {
        [key: string]: {
            do?: boolean;
            desc?: string;
        };
    };
    branch?: string;
    config?: {
        [key: string]: string | boolean;
    };
    create_date?: string;
    extra_datatype_tags?: {
        [key: string]: any[];
    };
    handle_date?: string;
    input_multicount?: { [key: string]: any };
    input_project_override?: { [key: string]: any };
    input_selection?: { [key: string]: string };
    input_session?: { [key: string]: string };
    input_subject?: { [key: string]: string };
    input_tags?: { [key: string]: any[] };
    name?: string;
    output_tags?: {
        [key: string]: string[];
    };
    project?: string;
    removed?: boolean;
    session_match?: string;
    stats?: {
        counts?: {
            waiting?: number;
            running?: number;
            archived?: number;
        };
        tasks?: { [key: string]: any };
    };
    subject_match?: string;
    update_date?: string;
    user_id?: string;
    __v?: number;
    _id?: string;
}
