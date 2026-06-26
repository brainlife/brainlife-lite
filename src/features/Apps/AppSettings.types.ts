import { IApp, IAppConfig, IDataType } from '@/models/App.model';

export type IDatatypesMap = Map<string, { datatype: IDataType; datatypeTags: string[] }>;

type IAppInput = IApp['inputs'][number];
type IAppOutput = IApp['outputs'][number];
interface IAppDraft extends Omit<IApp, 'deprecated_by'> {
    deprecated_by?: string;
}

export interface IAppEditInputFile {
    id: string;
    file_id: string;
}

export interface IAppEditInput extends IAppInput {
    pid: number;
    files: IAppEditInputFile[];
    desc?: string;
}

export interface IAppEditOutput extends Omit<IAppOutput, 'files'> {
    pid: number;
    files?: string;
}

export interface IAppEditConfigParam extends IAppConfig {
    pid: number;
    id: string;
}

export interface IAppEditDraft {
    app: IAppDraft;
    configParams: IAppEditConfigParam[];
    inputs: IAppEditInput[];
    outputs: IAppEditOutput[];
}
