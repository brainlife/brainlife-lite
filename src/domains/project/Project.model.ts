import { ITask } from '@/domains/instance/Instance.model';
import { IApp } from '@/domains/app/App.model';
import { IProjectPipeline } from '@/domains/rule/Pipeline.model';

export interface IDatatypeDetail {
    _id: string;
    type:
        | {
              _id: string;
              name: string;
              desc: string;
          }
        | string;
    count: number;
    size: number;
    subject_count: number;
}

export interface IProjectInstanceStat {
    requested: number;
    running: number;
    failed: number;
    finished: number;
    stopped: number;
}

export interface IProjectResourceStat {
    resource_id?: string;
    name?: string;
    services?: string[];
    service?: string; // The current warehouse schema uses "services"."service" may be a deprecated property
    count?: number;
    total_walltime?: number;
    _id?: string;
}

export interface IRelatedPaper {
    abstract?: string;
    authors?: {
        institution?: string;
        name?: string;
    }[];
    citationCount?: number;
    doi?: string;
    fields: string[];
    publicationDate?: string;
    title?: string;
    venue?: string;
    _id?: string;
}

export interface IImportedDLDataset {
    dataset_id?: string;
    path?: string;
    dataset_description?: {
        Authors?: string[];
        Acknowledgements?: string[];
        Funding?: string[];
        ReferencesAndLinks?: string[];
        Name?: string;
        BIDSVersion?: string;
        License?: string;
        HowToAcknowledge?: string;
    };
    stats?: {
        subjects?: number;
        sessions?: number;
        datatypes?: {
            [key: string]: number;
        };
    };
    _id?: string;
}

export interface IProjectDataset {
    type: 'dandi' | 'bossdb';
    id: string;
    metadata: {
        name?: string;
        description?: string;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- dataset metadata is free-form and consumers read arbitrary keys off it
        [key: string]: any;
    };
}

/** One visit type of a project: a label tied to a protocol version. */
export type IProjectProtocolEntry = { label: string; protocol: string; version: number };

export interface IProject {
    _id: string;
    __v?: number;
    xnat?: { enabled: boolean; scans: unknown[] };
    user_id: string;
    update_date?: string;
    removed?: boolean;
    relatedPapers?: IRelatedPaper[];
    publishParticipantsInfo?: boolean;
    noPublicResource?: boolean;
    listed?: boolean;
    limitResource?: boolean;
    importedDLDatasets?: IImportedDLDataset[];
    datasets?: IProjectDataset[]; // External datasets like BossDB, DANDI
    agreements?: {
        agreement?: string | undefined;
        _id?: string | undefined;
    }[];
    /** the lab or center the project is filed under */
    organization?: string | null;
    admins: string[];
    members: string[];
    guests: string[];
    access: 'public' | 'private';
    name: string;
    desc: string;
    readme?: string;
    create_date: string;
    group_id: number;
    avatar?: string;
    type?: 'raw';
    storage?: 's3' | 's3fs';
    storage_config?: {
        prefix?: string;
        bucket?: string;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- storage_config holds provider-specific keys (provider, storage, project, path) that consumers read directly, and their shapes are not modeled
        [key: string]: any;
    };
    stats: {
        instances?: IProjectInstanceStat | null;
        datasets: {
            subject_count?: number;
            count?: number;
            size?: number;
            datatypes_detail?: IDatatypeDetail[];
            datatypes?: string[];
        };
        resources?: IProjectResourceStat[];
        apps: { count: number; app: IApp | string; task: ITask; _id?: string }[];
        rules?: {
            active?: number;
            inactive?: number;
        };
        publications?: number;
        groupanalysis?: {
            sessions: unknown[];
        };
        comments?: number;
    };
    pipelines?: IProjectPipeline;
    protocols?: IProjectProtocolEntry[];
}
