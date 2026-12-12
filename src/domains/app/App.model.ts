export interface IDatatypeVisualizerOption {
    docker?: boolean;
    _id: string;
    ui?: string;
    name?: string;
    desc?: string;
    avatar?: string;
}

export interface IDatatypeStandard {
    name: string;
    relation: 'equivalent' | 'partial' | 'format';
}

export interface IDatatypeGovernance {
    /** MDTAA risk tier 1-5 by default. */
    tier?: number;
    tier_label?: string;
    tier_conditions?: string[];
    /** Nearest Brain Imaging Privacy expert-consensus entry: a separate scale, not an MDTAA tier. */
    identifiability?: {
        class: string;
        entry?: string;
        label?: string;
        reid?: number | null;
        singleout?: number | null;
        source?: string;
        url?: string;
        checked?: string;
        /** "unverified" until a person has checked that the entry fits this datatype. */
        review?: string;
    };
    metadata_check?: { tool: string; applies: boolean };
}

export interface IDataType {
    _id?: string;
    name?: string;
    desc?: string;
    files?: {
        _id?: string;
        id?: string;
        filename?: string;
        required: boolean;
        ext?: string;
        desc?: string;
        dirname?: string;
    }[];
    admins?: string[];
    validator_branch?: string;
    uis?: (string | IDatatypeVisualizerOption)[];
    groupAnalysis?: boolean;
    /** Community standards it follows (written by the datatype catalog). */
    standards?: IDatatypeStandard[];
    /** Default governance (written by the datatype catalog; absent until it is). */
    governance?: IDatatypeGovernance;
    /** How many apps read and write it (GET /datatype?apps=count). */
    apps?: { input: number; output: number };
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
    version?: string;
    _datatype_tags?: string[];
    meta?: {
        id: string;
        type: string;
        required: boolean;
    }[];
}

export type IBrainlifeLiteApp = IApp & {
    appType: string; // the label that indicates what cateogory the app belongs to
};

export interface IAppConfig {
    id?: string;
    type?: 'input' | 'enum' | 'boolean' | 'string' | 'number' | 'preferred-resource' | 'github-branch';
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
}

export type IAppWithInputOutputDatatypes = Omit<IApp, 'inputs' | 'outputs'> & {
    inputs: (Omit<IApp['inputs'][0], 'datatype'> & { datatype: IDataType })[];
    outputs: (Omit<IApp['outputs'][0], 'datatype'> & { datatype: IDataType })[];
};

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
    config?: { [key: string]: IAppConfig };
    github_branch?: string;
    github?: string;
    kind?: 'native' | 'bids-app';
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
    retry?: number;
    __v?: number;
    inputs: {
        id?: string;
        datatype?: IDataType | string;
        datatype_tags?: string[];
        optional?: boolean;
        multi?: boolean;
        advanced?: boolean;
        _id?: string;
        includes?: string;
        desc?: string;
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
        files?: { [key: string]: string | number | boolean } | null;
        archive?: boolean;
    }[];
    deprecated_by?: string;
}

export interface IConfigureAppConfig {
    configKey: string;
    config: IAppConfig;
    value: string | boolean | number | undefined | null;
}
