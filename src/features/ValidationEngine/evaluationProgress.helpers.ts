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
    const title = !batch
        ? 'Ready when you are'
        : recovering
          ? 'Retrying result storage'
          : storageStopped
            ? 'We couldn’t finish saving your results'
            : failed
              ? 'Your submission needs attention'
              : complete
                ? 'Your results are ready'
                : batch.status === 'provisioning'
                  ? 'Preparing your submission'
                  : waiting
                    ? busy && files.some((file) => progress[file.id] !== undefined)
                        ? 'Uploading your predictions'
                        : 'Waiting for your files'
                    : phase === 1
                      ? 'Checking your predictions'
                      : phase === 2
                        ? done === batch.fileCount
                            ? 'Saving evaluation results'
                            : 'Evaluating your predictions'
                        : phase === 3
                          ? 'Combining your scores'
                          : 'Saving your results';
    const subtitle = !batch
        ? 'Submit your predictions to follow every stage here.'
        : recovering
          ? 'Completed evaluations are kept. We’ll continue automatically when the results are saved.'
          : storageStopped
            ? batch.storageRecovery?.canRetry
                ? 'Automatic retries did not finish saving the results. Try again below; no new upload is needed.'
                : 'Contact support with the submission ID below. Your completed evaluations are kept; no new upload is needed.'
            : failed
              ? 'Open the file details to see what needs fixing. Completed work is kept.'
              : complete
                ? 'Your scores are saved. Compare your team’s latest complete result on the leaderboard.'
                : waiting
                  ? 'Keep this page open until all uploads finish.'
                  : phase === 1
                    ? 'We’re checking each file before evaluation.'
                    : phase === 2
                      ? done === batch.fileCount
                          ? 'The evaluations are complete. We’re saving each result before combining the scores.'
                          : 'Files may be queued or running. Scores appear as they finish.'
                      : phase === 3
                        ? 'We’re calculating your average scores across all images.'
                        : 'We’re saving the final scores to your team’s project.';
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
        title,
        subtitle,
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
