import { IApp, IAppConfig } from '@/domains/app/App.model';

type IAppInput = IApp['inputs'][number];
type IAppOutput = IApp['outputs'][number];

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
    app: IApp;
    configParams: IAppEditConfigParam[];
    inputs: IAppEditInput[];
    outputs: IAppEditOutput[];
}
