import { ITask } from './Analysis.model';
import { IApp } from './App.model';

export interface IDatatypeDetail {
    _id: string;
    type: {
        _id: string;
        name: string;
        desc: string;
    };
    count: number;
    size: number;
    subject_count: number;
}

export interface IProjectInstance {
    requested: number;
    running: number;
    failed: number;
    finished: number;
    stopped: number;
}

export interface IResource {
    resource_id?: string;
    name?: string;
    services?: string[];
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
    stats: {
        instances?: IProjectInstance | null;
        datasets: {
            subject_count?: number;
            count?: number;
            size?: number;
            datatypes_detail?: IDatatypeDetail[];
            datatypes?: string[];
        };
        resources?: IResource[];
        apps: { count: number; app: IApp; task: ITask }[];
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
    pipelines?: {
        type?: string;
        name?: string;
        open?: boolean;
        color?: string;
        items?: {
            type?: string;
            name?: string;
            items?: {
                type?: string;
                ruleId?: string;
                id: string;
            }[];
            open?: boolean;
            color?: string;
            id?: string;
        }[];
    };
}
