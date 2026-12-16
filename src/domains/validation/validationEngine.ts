import { isAxiosError } from 'axios';
import api from '@/app/axios.config';
import { putUploadPart } from '@/domains/validation/validationEngineUpload';

export const ENGINE_PATH = '/validation-engine';
export function canUseValidationEngine(scopes?: string[]) {
    return !!scopes?.some((scope) => scope === 'admin' || scope === 'engine-teams');
}

export type Metadata = { subject?: string; stain?: string; crop?: string; modality?: string; method?: string };
export type GroundTruth = Metadata & { id: string; datatype: string; filename: string };
export type Datatype = {
    id: string;
    name: string;
    label: string;
    supported: boolean;
    reason?: string;
    groundTruthDatatypes: string[];
};
export type EngineConfig = {
    version?: number;
    ready: boolean;
    message?: string;
    datatypes: Datatype[];
    anonymousSubjects?: string[];
    requiredFiles?: { filename: string; path: string; datatypes: string[] }[];
    challengeRevision?: string;
};
export type Source = {
    provider: 'local' | 'dandi' | 'ember';
    filename: string;
    size: number;
    dandiset?: string;
    version?: string;
    assetId?: string;
    label?: { filename: string; size: number };
};
export type InputManifest = {
    revision: string;
    fileCount: number;
    subjectCount: number;
    files: { filename: string; path: string; predictionPath: string }[];
};
export type StorageRecovery = {
    state: 'waiting' | 'retrying' | 'ready' | 'exhausted' | 'blocked';
    canRetry: boolean;
    attempts?: number;
    nextRetryAt?: string;
    retryRequested?: boolean;
};
export type Submission = {
    id: string;
    team: string;
    batchId?: string;
    filenameSubject?: string;
    subject: string;
    datatype: string;
    filename: string;
    status: string;
    message?: string;
    storageRecovery?: StorageRecovery;
    projectId?: string;
    metricsDatasetId?: string;
    createdAt: string;
    metrics?: Record<string, number | null>;
    comparisonLabel?: string;
    provider?: Source['provider'];
    imageSize?: number;
    labelRequired?: boolean;
};
export const TERMINAL = new Set(['complete', 'failed', 'needs_attention']);
export const STAGES = [
    'provisioning',
    'awaiting_upload',
    'queued',
    'importing',
    'staging',
    'evaluating',
    'archiving',
    'complete',
];
export const STATUS_LABELS: Record<string, string> = {
    provisioning: 'Preparing team projects',
    aggregating: 'Calculating team averages',
    awaiting_upload: 'Waiting for upload',
    queued: 'Queued',
    importing: 'Saving data',
    staging: 'Preparing app inputs',
    evaluating: 'Running evaluation',
    archiving: 'Saving metrics',
    complete: 'Complete',
    failed: 'Failed',
    needs_attention: 'Needs administrator attention',
};
export const METRICS = ['dice', 'accuracy', 'precision', 'recall', 'specificity', 'iou'] as const;

// A filename can suggest semantics; .nii/.nii.gz alone cannot identify a datatype.
export function parseFilename(filename: string): Metadata {
    const base = filename
        .split('/')
        .pop()!
        .replace(/\.(?:nii(?:\.gz)?|tiff?)$/i, '');
    const entity = (key: string) => base.match(new RegExp(`(?:^|_)${key}-([^_]+)`))?.[1];
    const suffix = base.split('_').slice(-1)[0];
    return {
        subject: entity('sub'),
        stain: entity('stain'),
        crop: entity('seg'),
        method: entity('method'),
        modality: base.includes('_') && suffix && !suffix.includes('-') ? suffix : undefined,
    };
}

export function matchingGroundTruth(records: GroundTruth[], datatypes: string[], subject: string, meta: Metadata) {
    return records.filter(
        (gt) =>
            datatypes.includes(gt.datatype) &&
            gt.subject === subject &&
            (['stain', 'crop', 'modality'] as const).every((key) => !meta[key] || gt[key] === meta[key])
    );
}

export function formatMetric(value: unknown) {
    return typeof value === 'number' && Number.isFinite(value) ? value.toFixed(4) : '—';
}

export function engineError(error: unknown) {
    if (isAxiosError(error)) {
        if (error.response?.status === 404 || error.response?.status === 503)
            return error.response?.data?.message || 'The validation engine service is not available yet.';
        return error.response?.data?.message || 'The request failed. Please try again.';
    }
    return error instanceof Error ? error.message : 'The request failed.';
}

const endpoint = () =>
    import.meta.env.VALIDATION_ENGINE_DEV_PROXY
        ? '/api/warehouse/validation-engine'
        : `${import.meta.env.VITE_WAREHOUSE_API_URL}validation-engine`;
export const engineApi = {
    inputManifest: async () => {
        const { data } = await api.get<InputManifest>(`${endpoint()}/inputs`);
        if (
            !data ||
            typeof data.revision !== 'string' ||
            !Array.isArray(data.files) ||
            data.fileCount !== data.files.length ||
            !Number.isInteger(data.subjectCount) ||
            data.subjectCount < 1
        )
            throw new Error('The input image list is not available.');
        return data;
    },
    downloadInputs: async (revision: string, signal: AbortSignal, progress: (bytes: number) => void) =>
        (
            await api.get<Blob>(`${endpoint()}/inputs/download`, {
                params: { revision },
                responseType: 'blob',
                signal,
                onDownloadProgress: (event) => progress(event.loaded),
            })
        ).data,
    config: async () => {
        const { data } = await api.get<EngineConfig>(`${endpoint()}/config`);
        if (typeof data.ready !== 'boolean' || !Array.isArray(data.datatypes))
            throw new Error('The validation engine service returned an unexpected response.');
        return data;
    },
    adminCatalogue: async () => (await api.get<{ datasets: GroundTruth[] }>(`${endpoint()}/catalogue`)).data.datasets,
    adminMapping: async () => (await api.get<SubjectMapping>(`${endpoint()}/mapping`)).data,
    saveMapping: async (subjects: SubjectMapping['subjects'], expectedRevision?: string) =>
        (await api.post<SubjectMapping>(`${endpoint()}/mapping`, { subjects, expectedRevision })).data,
    review: async (files: BatchRequest['files'], challengeRevision: string) =>
        (
            await api.post<{
                results: { filename: string; valid: boolean; message?: string }[];
                revision: string;
                complete: boolean;
                message?: string;
            }>(`${endpoint()}/review`, { files, challengeRevision })
        ).data,
    teamAccess: async (team: string) =>
        (await api.get<TeamAccess>(`${endpoint()}/teams/access`, { params: { team } })).data,
    requestTeamAccess: async (team: string) =>
        (await api.post<TeamAccess>(`${endpoint()}/teams/access`, { team })).data,
    teamRole: async (userId: string) =>
        (await api.get<{ enabled: boolean }>(`${import.meta.env.VITE_AUTH_API_URL}engine-teams/${userId}`)).data,
    setTeamRole: async (userId: string, enabled: boolean) =>
        api.put(`${import.meta.env.VITE_AUTH_API_URL}engine-teams/${userId}`, { enabled }),
    teamRequests: async () => (await api.get<TeamRequest[]>(`${endpoint()}/team-requests`)).data,
    reviewTeamRequest: async (id: string, status: 'approved' | 'rejected') =>
        api.post(`${endpoint()}/team-requests/${id}`, { status }),
    createBatch: async (request: BatchRequest, key: string) =>
        (await api.post<Batch>(`${endpoint()}/batches`, request, { headers: { 'Idempotency-Key': key } })).data,
    batches: async () => (await api.get<Batch[]>(`${endpoint()}/batches`)).data,
    resolve: async (source: Pick<Source, 'provider' | 'dandiset' | 'version' | 'assetId'>) =>
        (await api.post<Source>(`${endpoint()}/archive/resolve`, source)).data,
    leaderboard: async (includeHidden = false) =>
        (await api.get<Batch[]>(`${endpoint()}/leaderboard`, { params: includeHidden ? { includeHidden: true } : {} }))
            .data,
    history: async (comparisonKey: string, cursor?: string, signal?: AbortSignal) => {
        const { data } = await api.get<BenchmarkHistoryPage>(`${endpoint()}/leaderboard/history`, {
            params: { comparisonKey, limit: 200, ...(cursor ? { cursor } : {}) },
            signal,
        });
        if (
            !data ||
            !Array.isArray(data.rows) ||
            !data.scope?.id ||
            typeof data.hasMore !== 'boolean' ||
            (data.hasMore && (!data.nextCursor || data.nextCursor === cursor))
        )
            throw new Error('Comparable history is unavailable.');
        return data;
    },
    distributions: async (comparisonKey: string, batchIds: string[], signal?: AbortSignal) => {
        const { data } = await api.get<BenchmarkDistributions>(`${endpoint()}/leaderboard/distributions`, {
            params: { comparisonKey, batchIds: batchIds.join(',') },
            signal,
        });
        if (
            !data ||
            data.comparisonKey !== comparisonKey ||
            !Array.isArray(data.rows) ||
            data.rows.some(
                (row) =>
                    !batchIds.includes(row.batchId) ||
                    !Array.isArray(row.cases) ||
                    !Number.isInteger(row.expectedCaseCount) ||
                    row.expectedCaseCount < 0 ||
                    row.cases.some((item) => typeof item.caseId !== 'string' || !item.metrics)
            )
        )
            throw new Error('Per-image scores are unavailable.');
        if (
            data.benchmarkCases !== undefined &&
            (!Array.isArray(data.benchmarkCases) ||
                data.benchmarkCases.some(
                    (item) => !item || typeof item.id !== 'string' || typeof item.label !== 'string'
                ) ||
                new Set(data.benchmarkCases.map((item) => item.id)).size !== data.benchmarkCases.length)
        )
            throw new Error('Comparable image identities are unavailable.');
        return data;
    },
    setLeaderboardVisibility: async (id: string, hidden: boolean) =>
        api.post(`${endpoint()}/batches/${id}/leaderboard-visibility`, { hidden }),
    completeUpload: async (id: string) => api.post(`${endpoint()}/submissions/${id}/complete-upload`),
    retryStorage: async (id: string) => api.post(`${endpoint()}/batches/${id}/retry-storage`),
    async upload(id: string, kind: 'image' | 'label', file: File, progress: (value: number) => void) {
        const { data } = await api.post<{ uploadId: string; partSize: number; size: number; urls: string[] }>(
            `${endpoint()}/submissions/${id}/upload`,
            { kind }
        );
        const parts: { ETag: string; PartNumber: number }[] = [];
        try {
            if (file.size !== data.size)
                throw new Error('Reselect the original file: its size does not match this submission.');
            for (let index = 0; index < data.urls.length; index++) {
                const start = index * data.partSize;
                const target = import.meta.env.VALIDATION_ENGINE_DEV_PROXY
                    ? `/api/validation-engine-upload?url=${encodeURIComponent(data.urls[index])}`
                    : data.urls[index];
                const response = await putUploadPart(target, file.slice(start, start + data.partSize), (loaded) =>
                    progress(Math.round((100 * (start + loaded)) / file.size))
                );
                const etag = response.headers.etag;
                if (!etag)
                    throw new Error('Storage did not expose its upload ETag. Check the bucket CORS configuration.');
                parts.push({ ETag: etag, PartNumber: index + 1 });
            }
            await api.post(`${endpoint()}/submissions/${id}/upload/complete`, { kind, uploadId: data.uploadId, parts });
        } catch (error) {
            await api
                .post(`${endpoint()}/submissions/${id}/upload/abort`, { kind, uploadId: data.uploadId })
                .catch(() => undefined);
            throw error;
        }
    },
};

export type MetricGroup = 'raw' | 'target_informed_neighbor_corrected';
export type CaseScore = {
    caseId: string;
    benchmarkCaseId?: string | null;
    metrics: Partial<Record<MetricGroup, Record<string, number | null>>>;
};
export type BenchmarkDistributions = {
    comparisonKey: string;
    benchmarkCases?: { id: string; label: string }[];
    rows: { batchId: string; expectedCaseCount: number; cases: CaseScore[] }[];
};
export type MetricSummary = { mean: number | null; std: number | null; n: number };
export type Batch = {
    leaderboardHidden?: boolean;
    id: string;
    team: string;
    description: string;
    status: string;
    message?: string;
    storageRecovery?: StorageRecovery;
    fileCount: number;
    files?: Submission[];
    createdAt: string;
    completedAt?: string;
    projectId?: string;
    aggregateDatasetId?: string;
    comparisonKey: string;
    summary?: Record<MetricGroup, Record<string, MetricSummary>>;
};
export type BatchRequest = {
    team: string;
    description: string;
    challengeRevision: string;
    files: { datatype: string; source: Source }[];
};
export type TeamAccess = { status: 'new' | 'approved' | 'required' | 'pending' | 'rejected'; team?: string };
export type TeamRequest = { id: string; team: string; requester: string; createdAt: string };
export const PREDICTION_PATTERN =
    /^sub-(\d{2,})_stain-([A-Za-z0-9][A-Za-z0-9-]*)_seg-([A-Za-z0-9][A-Za-z0-9-]*(?:\+[A-Za-z0-9][A-Za-z0-9-]*)*)(?:_method-([A-Za-z0-9][A-Za-z0-9-]*))?_desc-pred_([A-Za-z0-9]+)\.nii\.gz$/;
export function filenameIssue(filename: string): string | undefined {
    const parts = filename.split('/');
    const match = parts.at(-1)?.match(PREDICTION_PATTERN);
    if (
        parts.some(
            (part) =>
                !part ||
                part === '.' ||
                part === '..' ||
                [...part].some((char) => char === '\\' || char.charCodeAt(0) <= 0x1f)
        )
    )
        return 'Choose a relative subject folder path without empty folders or parent-directory references.';
    if (!match)
        return 'Rename this file to follow the example above, then select it again. Use the assigned numeric subject label and a compressed .nii.gz file.';
    if (parts.length > 1 && parts.at(-2) !== `sub-${match[1]}`)
        return 'The subject folder must match the subject in the filename.';
}
export function formatSummary(value?: MetricSummary) {
    return value && value.n > 0 ? `${formatMetric(value.mean)} ± ${formatMetric(value.std)}` : '—';
}

export type SubjectMapping = { revision?: string; subjects: { alias: string; subject: string }[] };

export type BenchmarkHistoryPage = {
    rows: (Batch & { teamId: string })[];
    scope: {
        id: string;
        challengeRevision: string;
        evaluationCommit: string;
        aggregationCommit: string;
        aggregationAppId: string;
        aggregationDatatypeId: string;
    };
    comparisonKey: string;
    asOf: string;
    hasMore: boolean;
    nextCursor: string | null;
    limit: number;
};
