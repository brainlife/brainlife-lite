import { IDataType } from '@/domains/datatype/Datatype.model';
import { ITask } from '@/domains/instance/Instance.model';
import { IProject } from '@/domains/project/Project.model';

export enum EDatasetStatus {
    ARCHIVED = 'stored', // used in the server
    FAILED = 'failed', // used in the server
    STORING = 'storing', // used in the server
    UNSTAGED = 'removed', // only used in the client
    RUNNING = 'running', // only used in the client
    STAGED = 'temporarily_stored', // only used in the client
    UNKNOWN = 'unknown', // only used in the client
    WAITING = 'waiting', // only used in the client
}

export const DatasetStatusToColor = {
    [EDatasetStatus.RUNNING]: {
        color: 'var(--mui-palette-primary-main)',
    },
    [EDatasetStatus.ARCHIVED]: {
        color: 'var(--mui-palette-success-main)',
    },
    [EDatasetStatus.FAILED]: {
        color: 'var(--mui-palette-error-main)',
    },
    [EDatasetStatus.UNSTAGED]: {
        color: 'var(--mui-palette-warning-main)',
    },
    [EDatasetStatus.STAGED]: {
        color: 'var(--mui-palette-warning-main)',
    },
    [EDatasetStatus.UNKNOWN]: {
        color: 'var(--mui-palette-grey-400)',
    },
    [EDatasetStatus.WAITING]: {
        color: 'var(--mui-palette-primary-main)',
    },
    [EDatasetStatus.STORING]: {
        color: 'var(--mui-palette-primary-main)',
    },
};

export interface IDataset {
    archive_task_id?: string;
    create_date?: string;
    datatype?: string | IDataType;
    datatype_tags?: string[];
    datatype_version?: string;
    desc?: string;
    download_count?: number;
    meta?: { [key: string]: unknown } & { subject?: string; run?: string; session?: string };
    project?: string | IProject;
    prov?: {
        instance_id?: string;
        output_id?: string;
        task?: ITask;
        task_id?: string;
        subdir?: string;
    };
    publications?: string[];
    removed?: boolean;
    size?: number;
    status?: EDatasetStatus.ARCHIVED | EDatasetStatus.FAILED | EDatasetStatus.STORING;
    storage?: string;
    storage_config?: { [key: string]: string } & {
        files?: { local: string; url: string }[];
        project?: { _id: string; name: string };
        path?: string; // for datalad and xnat
        storage?: string; // options include: 'xnat', 'jetstream', 'osiris', 'dcwan/hcp', 'nki', 'openneuro', 'copy', and 'datalad'
        contname?: string; // jetstream storage
        filename?: string; // jetstream storage
        hostname?: string; // xnat storage
        token?: string; // xnat storage
        secretEnc?: string; // xnat storage

        storage_config?: {
            // for datalad - when a dataset is copied from another project which was originally stored in datalad
            commit_id?: string;
            dldataset_id?: string;
            dlitem_id?: string;
            files?: { dest: 'string'; src?: string }[];
            path?: string;
        };
    };
    tags?: string[];
    update_date?: string;
    user_id?: string;
    __v?: number;
    _canedit?: boolean;
    _id?: string;
}

export interface ICollectionDataset {
    _id?: string;
    dataset?: {
        datatype?: string;
        datatype_tags?: string[];
        desc?: string;
        meta?: { [key: string]: string | number | boolean };
        tags?: string[];
        _id?: string;
    };
}
