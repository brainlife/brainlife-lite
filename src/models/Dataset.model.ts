import { IDataType } from './App.model';

export interface IDataset {
    archive_task_id?: string;
    create_date?: string;
    datatype?: IDataType;
    datatype_tags?: string[];
    desc?: string;
    download_count?: number;
    meta?: { subject?: string };
    project?: string;
    prov?: {
        task?: {
            name?: string;
        };
    };
    removed?: boolean;
    size?: number;
    status?: string;
    storage?: string;
    tags?: string[];
    _canedit?: boolean;
    _id?: string;
}
