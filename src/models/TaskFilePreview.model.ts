import { ITaskDiagnosticPreview } from './TaskDiagnostics.model';

export interface ITaskFilePreview extends ITaskDiagnosticPreview {
    contentType?: string;
    byteLength?: number;
}
