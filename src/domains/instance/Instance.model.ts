import { IApp } from '@/domains/app/App.model';

export interface ITaskInput {
    dataset_id?: string;
    datatype?: string;
    datatype_tags?: string[];
    id?: string; // this is not guaranteed to be unique. It is a descriptor of the datatype (i.e. dwi, fmap, etc)
    keys?: string[];
    meta?: {
        [key: string]: string | number | number[] | string[] | undefined | boolean | { [key: string]: unknown };
        subject?: string;
        session?: string;
        dim?: number[];
        pixdim?: number[];
    };
    project?: string;
    subdir?: string;
    tags?: string[];
    task_id?: string;
    create_date?: string;
    prov?: unknown;
    archive?: {
        project?: string;
        desc?: string;
    };
    _id?: string;
    source?: ITaskOutputSource;
}

export interface ITaskOutputSource {
    type: 'remote';
    provider: 'dandi' | 'ember' | 'bossdb' | string;
    access?: string;
    url?: string;
    files?: Record<string, { type?: string; url?: string; uri?: string }>;
    locator?: Record<string, unknown>;
    integrity?: Record<string, unknown>;
}

export interface ITaskOutput {
    dataset_id?: string;
    datatype?: string;
    datatype_tags?: string[];
    id?: string;
    meta?: {
        [key: string]: string | number | number[] | string[] | boolean;
    };
    project?: string;
    subdir?: string;
    tags?: string[];
    files?: { [key: string]: string | number | boolean } | null;
    desc?: string;
    archive?: {
        project?: string;
        desc?: string;
    };
    source?: ITaskOutputSource;
}

export enum EBrainlifeServiceName {
    STARTSWITHVALIDATORSTR = 'brainlife/validator-',
    BRAINLIFEAPPARCHIVE = 'brainlife/app-archive',
    BRAINLIFEAPPARCHIVESECONDARY = 'brainlife/app-archive-secondary',
    BRAINLIFEAPPSTAGE = 'brainlife/app-stage',
    BRAINLIFEAPPSTAGEREFERENCE = 'brainlife/app-stage-reference',
    BRAINLIFEGALAUNCHER = 'brainlife/ga-launcher',
}

export enum ETaskStatus {
    FAILED = 'failed',
    FINISHED = 'finished',
    REMOVED = 'removed',
    REQUESTED = 'requested',
    RUNNING = 'running',
    STOP_REQUESTED = 'stop_requested',
    REMOVE_REQUESTED = 'remove_requested',
    STOPPED = 'stopped',
    // the statuses above are the important ones
    OK = 'ok',
    RUNNING_SYNC = 'running_sync',
    WAITING = 'waiting',
    EMPTY = 'empty',
    UNKNOWN = 'unknown', // created and only used in the client
    AMBIGUOUS = 'ambiguous', // created and only used in the client
}

// task config that is outputted for brainlife/app-secondary-archive
export type ITaskSecondaryArchiveConfig = {
    requests: {
        app: { commit_id?: string; name?: string; service?: string };
        finish_date?: string;
        group_id?: number;
        instance_id?: string;
        output: Omit<ITaskOutput, 'dataset_id' | 'project' | 'archive'>;
    }[];
};

export type ITaskArchiveConfig = {
    datasets: {
        create_date?: string;
        dataset_id?: string;
        dir?: string;
        project?: string;
        storage?: string;
        storage_config?: { [key: string]: unknown };
    }[];
};

/**
 * This complicated config property represents the information involved in the input, processing, and output of the task.
 * It is a combination of both the IRule config (flat kvps derived from the app config) as well as other information about the task.
 */
export type ITaskConfig = { [key: string]: unknown } & {
    // Allow any additional properties
    datasets?: {
        id?: string;
        outdir?: string;
        project?: string;
        storage?: string;
        storage_config?: { [key: string]: string };
        dataset_id?: string;
    }[]; // i believe this property only appears for app stage tasks
    _inputs?: ITaskInput[];
    _outputs?: ITaskOutput[];
    requests?: {
        src?: string;
        group_id?: number;
        instance_id?: string;
        task_id?: string;
        subdir?: string;
        output?: ITaskOutput;
        app?: {
            service?: string;
            commit_id?: string;
            name?: string;
        };
        finish_date?: string;
        validator?: boolean;
    }[];
    _tid?: number;
    container?: string;
    notebook?: string;
    group?: number;
    preprocess?: boolean;
    _app?: string | IApp;
    _rule?: {
        id?: string;
        session?: string | null;
        subject?: string | null;
    };
    project?: {
        name?: string;
        _id?: string;
    };
    validator_task?: ITask; // is this deprecated? Not sure if this is still used
};

export interface ITask {
    aws_job_id?: string;
    commit_id?: string;
    config?: ITaskConfig; // Add this later – ITaskArchiveConfig | ITaskSecondaryArchiveConfig;
    create_date?: string;
    deps?: unknown[];
    deps_config?: ({ [key: string]: string | string[] } & {
        task?: string;
        subdirs?: string[];
        mode?: 'filesystem' | 'reference';
        _id?: string;
    })[];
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
    status?: ETaskStatus;
    status_msg?: string;
    finish_date?: string;
    fail_date?: string;
    update_date?: string;
    retry?: number;
    user_id?: string;
    preferred_resource_id?: string;
    __v?: number;
    _envs?: { [key: string]: string | number };
    _group_id?: number;
    _id?: string;
    follow_task_id?: string;
}

export interface IInstance {
    _id?: string;
    status?: 'empty' | 'running' | 'requested' | 'failed' | 'finished' | 'stopped' | 'stop_requested' | 'removed';
    create_date?: string;
    update_date?: string;
    name?: string;
    desc?: string;
    config?: {
        rule_subject?: string;
        rule_session?: string;
        brainlife?: boolean;
        counts?: {
            requested?: number;
            running?: number;
            failed?: number;
            finished?: number;
            stopped?: number;
            removed?: number;
        };
        summary?: {
            tid?: number;
            task_id?: string;
            user_id?: string;
            service?: string;
            status?: string;
            name?: string;
        }[];
    };
    user_id?: string;
    group_id?: number;
    __v?: number;
    _status_changed?: boolean;
}

export interface IInstanceAndTasks {
    instance: IInstance;
    tasks: ITask[];
}
