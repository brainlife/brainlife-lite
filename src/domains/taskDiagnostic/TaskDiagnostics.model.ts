export type DiagnosticUploadStatus = 'pending' | 'complete' | 'partial' | 'failed' | 'unknown';
export type DiagnosticProvenance = 'current' | 'legacy' | 'unavailable';

export interface ITaskDiagnosticEvidence {
    path: string;
    text: string;
    line?: number;
    offset?: number;
}

export interface ITaskDiagnostics {
    runId: string;
    provenance: DiagnosticProvenance;
    uploadStatus: DiagnosticUploadStatus;
    evidenceTruncated?: boolean;
    summary: {
        kind: string;
        title: string;
        detail: string;
        nextSteps: string[];
        evidence: ITaskDiagnosticEvidence[];
        lastStep?: string;
        detailedLog?: ITaskDiagnosticEvidence;
    } | null;
}

export interface ITaskDiagnosticFile {
    filename: string;
    directory: boolean;
    attrs: { size?: number; mtime?: number };
}

export interface ITaskDiagnosticFiles {
    files: ITaskDiagnosticFile[];
    nextToken?: string;
    provenance: DiagnosticProvenance;
    uploadStatus: DiagnosticUploadStatus;
}

export interface ITaskDiagnosticPreview {
    runId?: string;
    provenance?: DiagnosticProvenance;
    uploadStatus?: DiagnosticUploadStatus;
    path: string;
    text: string;
    size: number;
    truncated: boolean;
    binary: boolean;
    offset: number;
    nextOffset?: number;
}
