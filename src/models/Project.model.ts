/* eslint-disable @typescript-eslint/no-explicit-any */
import { ITask } from './Instance.model';
import { IApp } from './App.model';
import { IProjectPipeline } from './Pipeline.model';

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
        Authors?: any[];
        Acknowledgements?: any[];
        Funding?: any[];
        ReferencesAndLinks?: any[];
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

// Project creation interfaces
export interface IProjectDataset {
    type: 'dandi' | 'bossdb';
    id: string;
    metadata: {
        name?: string;
        description?: string;
        [key: string]: any;
    };
}

export interface IGroup {
    _id?: number;
    id: number;
    name: string;
    desc: string;
    admins: string[];
    members: string[];
    create_date: string;
    active: boolean;
}

export interface ICreateGroupRequest {
    admins: number[]; // Array of user subs
    members: number[]; // Array of user subs
}

export interface ICreateProjectRequest {
    name: string;
    desc: string;
    group_id: number;
    access: 'public' | 'private';
    datasets?: IProjectDataset[];
}

export interface IProject {
    _id: string;
    __v?: number;
    xnat?: { enabled: boolean; scans: any[] };
    user_id: string;
    update_date?: string;
    removed?: boolean;
    relatedPapers?: IRelatedPaper[];
    publishParticipantsInfo?: boolean;
    noPublicResource?: boolean;
    listed?: boolean;
    limitResource?: boolean;
    importedDLDatasets?: any[];
    datasets?: IProjectDataset[]; // External datasets like BossDB, DANDI
    agreements?: {
        agreement?: string | undefined;
        _id?: string | undefined;
    }[];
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
            sessions: any[];
        };
        comments?: number;
    };
    pipelines?: IProjectPipeline;
}
