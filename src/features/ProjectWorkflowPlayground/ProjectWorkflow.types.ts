import { IDataType } from '@/models/App.model';

// These are services that are not part of the default brainlife pipeline no matter what data is used
export enum EDefaultBrainlifeServices {
    APPSTAGE = 'brainlife/app-stage',
}

export interface ITaskData {
    taskDataIdentifier: string;
    datatypeIdentifier: string;
    datasetId?: string;
    datatypeId?: string;
    datatypeTags?: string[];
    id?: string; // data type id (same as output id)
    subject?: string;
    session?: string;
    tags?: string[];
    desc?: string;
    datatype?: IDataType;
    dtvTaskId?: string;
    dtaTaskId?: string;
    secondaryTaskId?: string;
    taskId?: string;
}
