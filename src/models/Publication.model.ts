import { ITask } from './Analysis.model';
import { IApp, IDataType } from './App.model';
import { IProject, IRelatedPaper } from './Project.model';

export interface IPublicationReleaseApp {
    app?: string | IApp;
    count?: number;
    task?: ITask;
    _id?: string;
}

export interface IPublicationReleaseSet {
    count?: number;
    datatype?: Pick<IDataType, 'desc' | 'groupAnalysis' | 'name' | '_id'>;
    datatype_tags?: string[];
    size?: number;
    subjects?: string[];
    tags?: string[];
    _id?: string;
}

export interface IGAArchive {
    _id?: string;
    sectask_id?: string;
    notebook?: string;
    name?: string;
    dataset_id?: string;
    container?: string;
}

export interface IPublicationRelease {
    apps?: IPublicationReleaseApp[];
    create_date?: string;
    gaarchives?: IGAArchive[]; // notebooks archived for group analyses
    name?: string;
    desc?: string;
    removed?: boolean;
    sessions?: number;
    sets?: IPublicationReleaseSet[];
    subjects?: number;
    _id?: string;
}

export interface IFunding {
    funder?: string;
    id?: string; // funding identifier (like grant number)
    _id?: string;
}

export type IPublicationRequest = Omit<IPublication, 'project'> & { project?: string };
export interface IPublication {
    _id?: string;
    __v?: number;
    authors?: string[];
    contributors?: string[];
    create_date?: string;
    desc?: string;
    fundings?: IFunding[];
    license?: string;
    name?: string;
    project?: IProject | string;
    readme?: string;
    relatedPapers?: IRelatedPaper[];
    doi?: string;
    releases?: IPublicationRelease[];
    removed?: boolean;
    tags?: string[];
    user_id?: string;
}
