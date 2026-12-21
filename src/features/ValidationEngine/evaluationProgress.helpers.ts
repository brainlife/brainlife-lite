import { Batch, Submission } from '@/domains/validation/validationEngine';

export const fileLabels: Record<string, string> = {
    provisioning: 'Getting ready',
    awaiting_upload: 'Upload needed',
    queued: 'Waiting to check',
    importing: 'Checking file',
    staging: 'Getting ready',
    evaluating: 'Evaluating',
    archiving: 'Saving scores',
    complete: 'Done',
    failed: 'Needs attention',
    needs_attention: 'Needs attention',
};

export const isFileDone = (file: Submission) =>
    ['complete', 'archiving'].includes(file.status) || !!file.storageRecovery;

export function phaseOf(batch: Batch) {
    if (batch.status === 'complete') return 4;
    if (batch.status === 'archiving') return 4;
    if (
        batch.status === 'aggregating' ||
        (batch.files?.length && batch.files.every((file) => file.status === 'complete'))
    )
        return 3;
    if (!batch.files?.length || batch.files.some((file) => file.status === 'awaiting_upload')) return 0;
    if (batch.files.some((file) => ['queued', 'importing', 'staging', 'provisioning'].includes(file.status))) return 1;
    return 2;
}

type ActivityInput = {
    batch?: Batch;
    busy: boolean;
    progress: Record<string, number>;
    uploadErrors: Record<string, string>;
};

type ActivityStage = {
    batch?: Batch;
    recovering: boolean;
    storageStopped: boolean;
    failed: boolean;
    complete: boolean;
    waiting: number;
    uploading: boolean;
    phase: number;
    done: number;
};

function activityTitle({
    batch,
    recovering,
    storageStopped,
    failed,
    complete,
    waiting,
    uploading,
    phase,
    done,
}: ActivityStage) {
    if (!batch) return 'Ready when you are';
    if (recovering) return 'Retrying result storage';
    if (storageStopped) return 'We couldn’t finish saving your results';
    if (failed) return 'Your submission needs attention';
    if (complete) return 'Your results are ready';
    if (batch.status === 'provisioning') return 'Preparing your submission';
    if (waiting) return uploading ? 'Uploading your predictions' : 'Waiting for your files';
    if (phase === 1) return 'Checking your predictions';
    if (phase === 2) return done === batch.fileCount ? 'Saving evaluation results' : 'Evaluating your predictions';
    if (phase === 3) return 'Combining your scores';
    return 'Saving your results';
}

function activitySubtitle({
    batch,
    recovering,
    storageStopped,
    failed,
    complete,
    waiting,
    phase,
    done,
}: ActivityStage) {
    if (!batch) return 'Submit your predictions to follow every stage here.';
    if (recovering) return 'Completed evaluations are kept. We’ll continue automatically when the results are saved.';
    if (storageStopped)
        return batch.storageRecovery?.canRetry
            ? 'Automatic retries did not finish saving the results. Try again below; no new upload is needed.'
            : 'Contact support with the submission ID below. Your completed evaluations are kept; no new upload is needed.';
    if (failed) return 'Open the file details to see what needs fixing. Completed work is kept.';
    if (complete) return 'Your scores are saved. Compare your team’s latest complete result on the leaderboard.';
    if (waiting) return 'Keep this page open until all uploads finish.';
    if (phase === 1) return 'We’re checking each file before evaluation.';
    if (phase === 2)
        return done === batch.fileCount
            ? 'The evaluations are complete. We’re saving each result before combining the scores.'
            : 'Files may be queued or running. Scores appear as they finish.';
    if (phase === 3) return 'We’re calculating your average scores across all images.';
    return 'We’re saving the final scores to your team’s project.';
}

export function deriveActivity({ batch, busy, progress, uploadErrors }: ActivityInput) {
    const files = batch?.files || [];
    const done = files.filter(isFileDone).length;
    const issues = files.filter((file) => ['failed', 'needs_attention'].includes(file.status) || uploadErrors[file.id]);
    const waiting = files.filter((file) => file.status === 'awaiting_upload').length;
    const failed =
        !!batch &&
        !batch.storageRecovery?.retryRequested &&
        (['failed', 'needs_attention'].includes(batch.status) || issues.length > 0);
    const complete = batch?.status === 'complete';
    const recovering =
        !!batch?.storageRecovery && ['waiting', 'retrying', 'ready'].includes(batch.storageRecovery.state);
    const storageStopped = !!batch?.storageRecovery && ['exhausted', 'blocked'].includes(batch.storageRecovery.state);
    const phase = batch ? phaseOf(batch) : -1;
    const uploaded = files.filter((file) => !['provisioning', 'awaiting_upload'].includes(file.status)).length;
    const uploadedProgress =
        uploaded +
        files
            .filter((file) => file.status === 'awaiting_upload')
            .reduce((sum, file) => sum + (progress[file.id] || 0) / 100, 0);
    const stage = {
        batch,
        recovering,
        storageStopped,
        failed,
        complete,
        waiting,
        uploading: busy && files.some((file) => progress[file.id] !== undefined),
        phase,
        done,
    };
    return {
        files,
        done,
        issues,
        waiting,
        failed,
        complete,
        storageStopped,
        phase,
        uploaded,
        uploadedProgress,
        title: activityTitle(stage),
        subtitle: activitySubtitle(stage),
    };
}

export function filterActivityFiles(files: Submission[], issues: Submission[], issuesOnly: boolean, search: string) {
    return files.filter(
        (file) =>
            (!issuesOnly || issues.some((issue) => issue.id === file.id)) &&
            file.filename.toLowerCase().includes(search.toLowerCase())
    );
}

export type EvaluationActivityView = ReturnType<typeof deriveActivity>;
