import { ITaskDiagnosticPreview } from '@/domains/taskDiagnostic/TaskDiagnostics.model';

export interface ITaskFilePreview extends ITaskDiagnosticPreview {
    contentType?: string;
    byteLength?: number;
}
