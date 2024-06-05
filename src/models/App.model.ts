export interface IDataType {
    _id: string;
    name: string;
    desc?: string;
    files?: {
        _id: string;
        id: string;
        filename?: string;
        required: boolean;
        ext?: string;
        desc?: string;
        dirname?: string;
    }[];
    admins?: string[];
    validator_branch?: string;
    uis?: (
        | {
              docker?: boolean;
              _id: string;
              ui?: string;
              name?: string;
              desc?: string;
              avatar?: string;
          }
        | string
    )[];
    groupAnalysis?: boolean;
    bids?: {
        _id: string;
        maps: {
            _id: string;
            src: string;
            dest: string;
        }[];
        derivatives: string;
    };
    validator?: string;
    samples?: string[];
    __v?: number;
    create_date?: string;
    datatype_tags?: (
        | string
        | {
              _id: string;
              desc: string;
              datatype_tag: string;
          }
    )[];
    readme?: string;
    _datatype_tags?: string[];
    meta?: {
        id: string;
        type: string;
        required: boolean;
    }[];
}

export interface IInputOutput {
    id: string;
    desc: string;
    datatype: IDataType;
    datatype_tags: string[];
    optional: false;
    multi: false;
    advanced: false;
    _id: '5dc1c2e57f55b8d0b9bd3023';
}

export interface ITask {
    commit_id?: string;
    config?: {
        bvals?: string;
        bvecs?: string;
        input?: string;
        volume?: string;
        _app?: string;
    };
    create_date?: string;
    deps_config?: {
        subdirs?: string[];
        task?: string;
        _id?: string;
    }[];
    finish_date?: string;
    instance_id?: string;
    name?: string;
    resource_id?: string;
    service?: string;
    service_branch?: string;
    start_date?: string;
    user_id?: string;
    _id?: string;
}

export interface IApp {
    _id: string;
    name: string;
    desc: string;
    stats?: {
        stars?: number;
        serviceinfo?: {
            _id?: string;
            counts?: {
                _id: string;
                failed: number;
                finished: number;
                removed: number;
                requested: number;
                running: number;
                running_sync: number;
                stop_requested: number;
            };
            success_rate?: number;
            users?: number;
            readme_status?: string;
            runtime_mean?: number;
            runtime_std?: number;
            service?: string;
            __v?: number;
        };
        success_rate?: number;
        users?: number;
        runtime_mean?: number;
        runtime_std?: number;
        requested?: number;
        resources: {
            _id: string;
            resource_id: string;
            name: string;
        }[];
        examples?: number;
        groups?: number;
        gitinfo?: {
            desc?: string | null;
            tags?: string[];
            stats?: { stars?: number };
            contributors?: {
                name?: string;
                email?: string | null;
            }[];
        };
    };
    admins?: string[];
    projects?: unknown[];
    tags?: string[];
    removed?: boolean;
    avatar?: string;
    config?: {
        [key: string]: {
            id?: string;
            type?: string;
            placeholder?: string;
            advanced?: boolean;
            desc?: string;
            default?: string | boolean | number | null;
            _order?: number;
            pid?: number;
            optional?: boolean;
            file_id?: string;
            input_id?: string;
            options?: {
                desc: string;
                label: string;
                value: string;
            }[];
            readonly?: boolean;
            multiline?: boolean;
            min?: number;
            max?: number;
        };
    };
    github_branch?: string;
    github?: string;
    desc_override?: string;
    user_id?: string;
    config_id?: string;
    _canedit?: boolean;
    contributors?: {
        name: string;
        email: null | string;
        _id: string;
    }[];
    create_date?: string;
    doi?: string;
    __v?: number;
    inputs: {
        id?: string;
        desc?: string;
        datatype?: IDataType | string;
        datatype_tags?: string[];
        optional?: boolean;
        multi?: boolean;
        advanced?: boolean;
        _id?: string;
    }[];
    outputs: {
        id?: string;
        _id?: string;
        desc?: string;
        datatype?: IDataType | string;
        datatype_tags?: string[];
        optional?: boolean;
        multi?: boolean;
        advanced?: boolean;
        datatype_tags_pass?: string | null;
        output_on_root?: boolean;
        name?: string;
        files?:
            | null
            | {
                  _id?: string;
                  id?: string;
                  filename?: string;
                  ext?: string;
                  required?: boolean;
              }[]
            | {
                  tensors?: string;
              };
        archive?: boolean;
    }[];
}
