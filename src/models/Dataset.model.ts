import { EDatasetStatus } from '@/components/TaskDataArchiveStatusChakra';
import { IDataType } from './App.model';
import { ITask } from './Instance.model';
import { IProject } from './Project.model';

export interface IDataset {
    archive_task_id?: string;
    create_date?: string;
    datatype?: IDataType;
    datatype_tags?: string[];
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
        datatype?: IDataType | string;
        datatype_tags?: string[];
        desc?: string;
        meta?: { [key: string]: string | number | boolean };
        tags?: string[];
        _id?: string;
    };
}
