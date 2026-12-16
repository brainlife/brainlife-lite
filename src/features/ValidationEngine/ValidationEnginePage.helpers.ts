import { Batch, EngineConfig, filenameIssue, parseFilename, Submission } from '@/domains/validation/validationEngine';
import { evaluationStatus } from '@/domains/validation/enginePresentation';
import type { SubmissionEntry } from './hooks/useValidationSubmission';

const PREDICTION_EXTENSION = /\.nii\.gz$/;

export function entryAlias(entry: SubmissionEntry) {
    return parseFilename(entry.source.filename).subject || '';
}

function entryIdentity(entry: SubmissionEntry) {
    const parsed = parseFilename(entry.source.filename);
    return [parsed.subject, parsed.stain, parsed.crop, parsed.modality, entry.datatype].join(':');
}

const baseName = (filename: string) => filename.split('/').pop();

/** Keys of entries whose file name (without folders) appears more than once. */
export function duplicateNameKeys(entries: SubmissionEntry[]) {
    return new Set(
        entries
            .filter((entry, index) =>
                entries.some(
                    (other, otherIndex) =>
                        otherIndex !== index && baseName(other.source.filename) === baseName(entry.source.filename)
                )
            )
            .map((entry) => entry.key)
    );
}

/** True when two entries describe the same anonymous subject and comparison. */
export function hasDuplicateComparisons(entries: SubmissionEntry[]) {
    return entries.some((entry, index) =>
        entries.some((other, otherIndex) => otherIndex !== index && entryIdentity(other) === entryIdentity(entry))
    );
}

export type PredictionPick = { images: File[]; message: string } | { images?: undefined; message: string };

/** Picks the .nii.gz predictions from a chosen file or folder, sorted by name. */
export function pickPredictionImages(files: File[]): PredictionPick {
    const images = files.filter((file) => PREDICTION_EXTENSION.test(file.name));
    const unsupported = files.filter((file) => !PREDICTION_EXTENSION.test(file.name) && !file.name.startsWith('.'));
    if (!images.length || images.length > 1000)
        return { message: 'Choose a single image or a folder with 1–1,000 compressed NIfTI (.nii.gz) predictions.' };
    images.sort((a, b) => a.name.localeCompare(b.name));
    return {
        images,
        message: unsupported.length
            ? `${unsupported.length} other file(s) were skipped. Only .nii.gz predictions are used.`
            : '',
    };
}

/** Picks the image and label.json a resumed upload needs, or undefined when a required one is missing. */
export function pickResumeFiles(row: Submission, files: File[]) {
    const file = files.find((candidate) => candidate.name === baseName(row.filename));
    const label = files.find((candidate) => candidate.name === 'label.json');
    if ((row.provider === 'local' && !file) || (row.labelRequired && !label)) return undefined;
    return { file, label };
}

export type ReviewState = {
    isFetching: boolean;
    isError: boolean;
    data?: { complete?: boolean; results: { valid: boolean }[] };
};

/** The Files step may continue only when the service, team, and every reviewed file are ready. */
export function areFilesReady({
    config,
    description,
    accessAllowed,
    entries,
    review,
    maskTypeId,
}: {
    config?: EngineConfig;
    description: string;
    accessAllowed: boolean;
    entries: SubmissionEntry[];
    review: ReviewState;
    maskTypeId?: string;
}) {
    return (
        !!config?.ready &&
        config.version === 3 &&
        !!description.trim() &&
        accessAllowed &&
        entries.length > 0 &&
        !hasDuplicateComparisons(entries) &&
        !duplicateNameKeys(entries).size &&
        !review.isFetching &&
        !review.isError &&
        review.data?.complete === true &&
        review.data?.results.length === entries.length &&
        review.data.results.every((result) => result.valid) &&
        entries.every(
            (entry) =>
                !filenameIssue(entry.source.filename) &&
                maskTypeId !== undefined &&
                entry.datatype === maskTypeId &&
                PREDICTION_EXTENSION.test(entry.source.filename)
        )
    );
}

export function isTeamStepComplete(team: string, description: string, accessAllowed: boolean) {
    return !!team.trim() && !!description.trim() && accessAllowed;
}

/** Whether the footer's main button may move on from the given step (0 team, 1 files, 2 review). */
export function canContinue({
    step,
    locked,
    teamStepComplete,
    filesReady,
    ready,
}: {
    step: number;
    locked: boolean;
    teamStepComplete: boolean;
    filesReady: boolean;
    ready: boolean;
}) {
    if (locked) return false;
    if (step === 0) return teamStepComplete;
    if (step === 1) return filesReady;
    return ready;
}

export function submissionActionLabel(step: number, busy: boolean) {
    if (busy) return 'Working…';
    if (step === 0) return 'Continue';
    if (step === 1) return 'Review submission';
    return 'Start validation';
}

export function modalFooterHint(busy: boolean, modal: 'submission' | 'evaluation', viewedBatch?: Batch) {
    if (busy) return 'Keep this browser tab open while your files upload.';
    if (modal === 'submission') return 'Your draft stays here while this page is open.';
    if (viewedBatch?.files?.some((file) => file.status === 'awaiting_upload'))
        return 'Open View files to finish any pending uploads.';
    if (viewedBatch?.status === 'complete') return 'Your results are saved in your evaluation history.';
    return 'You can close this window and check back for updates.';
}

/** The loaded batches, with a just-submitted batch first until the list includes it. */
export function withSubmittedBatch(batches: Batch[] | undefined, submitted?: Batch) {
    return submitted && !batches?.some((batch) => batch.id === submitted.id)
        ? [submitted, ...(batches || [])]
        : batches || [];
}

/** A stable key that changes whenever another batch completes. */
export function completedBatchKey(batches: Batch[]) {
    return batches
        .filter((batch) => batch.status === 'complete')
        .map((batch) => batch.id)
        .sort()
        .join(',');
}

export function countActivity(batches: Batch[], uploadErrors: Record<string, string>) {
    return batches.reduce(
        (counts, batch) => {
            counts[evaluationStatus(batch, uploadErrors).kind]++;
            return counts;
        },
        { active: 0, attention: 0, complete: 0 }
    );
}
