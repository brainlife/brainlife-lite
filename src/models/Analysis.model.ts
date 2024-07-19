import { IApp } from './App.model';

export interface ITask {
    commit_id?: string;
    config?: {
        app?: string;
        container?: string;
        notebook?: string;
        group?: number;
        preprocess?: boolean;
        volume?: string;
        csd?: string;
        dwi?: string;
        input?: string;
        bvecs?: string;
        bvals?: string;
        _app?: string | IApp;
        project?: {
            name?: string;
            _id?: string;
        };
    };
    create_date?: string;
    deps?: any[];
    deps_config?: { [key: string]: string | string[] }[];
    desc?: string;
    gids?: number[];
    handle_date?: string;
    instance_id?: string;
    max_runtime?: number;
    name?: string;
    next_date?: string;
    remove_date?: string;
    request_date?: string;
    resource_id?: string;
    resource_ids?: string[];
    run?: number;
    service?: string;
    service_branch?: string;
    start_date?: string;
    status?: string;
    status_msg?: string;
    finish_date?: string;
    update_date?: string;
    user_id?: string;
    __v?: number;
    _envs?: { [key: string]: string | number };
    _group_id?: number;
    _id?: string;
}

export interface IInstance {
    _id?: string;
    __v?: number;
    user_id?: string;
    update_date?: string;
    status?: string;
    name?: string;
    group_id?: number;
    create_date?: string;
    config?: {
        summary?: any[];
    };
}
