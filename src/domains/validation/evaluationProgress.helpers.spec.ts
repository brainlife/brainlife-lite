import { describe, expect, it } from 'vitest';
import { Batch, Submission } from './validationEngine';
import { deriveActivity, phaseOf } from './evaluationProgress.helpers';

const file = (id: string, status: string, extra: Partial<Submission> = {}) =>
    ({ id, status, filename: `${id}.nii.gz`, ...extra }) as Submission;
const batch = (status: string, files: Submission[], extra: Partial<Batch> = {}): Batch => ({
    id: 'b1',
    team: 'Team',
    description: '',
    status,
    fileCount: files.length,
    files,
    createdAt: '',
    comparisonKey: '',
    ...extra,
});
const input = (value?: Batch, extra = {}) => ({ batch: value, busy: false, progress: {}, uploadErrors: {}, ...extra });

describe('phaseOf', () => {
    it.each([
        ['complete', [file('a', 'complete')], 4],
        ['archiving', [file('a', 'evaluating')], 4],
        ['aggregating', [file('a', 'evaluating')], 3],
        ['evaluating', [file('a', 'complete'), file('b', 'complete')], 3],
        ['provisioning', [], 0],
        ['evaluating', [file('a', 'awaiting_upload'), file('b', 'queued')], 0],
        ['evaluating', [file('a', 'importing'), file('b', 'complete')], 1],
        ['evaluating', [file('a', 'evaluating'), file('b', 'complete')], 2],
    ])('maps a %s batch to phase %i', (status, files, expected) => {
        expect(phaseOf(batch(status, files as Submission[]))).toBe(expected);
    });
});

describe('deriveActivity', () => {
    it('invites a first submission when there is no batch', () => {
        const view = deriveActivity(input());
        expect(view).toMatchObject({ title: 'Ready when you are', phase: -1, failed: false, complete: false });
    });

    it('counts finished files and reports the evaluating message', () => {
        const view = deriveActivity(input(batch('evaluating', [file('a', 'complete'), file('b', 'evaluating')])));
        expect(view.done).toBe(1);
        expect(view.phase).toBe(2);
        expect(view.title).toBe('Evaluating your predictions');
        expect(view.subtitle).toBe('Files may be queued or running. Scores appear as they finish.');
    });

    it('says the evaluations are saved once every file is done but the batch is not combined', () => {
        const view = deriveActivity(input(batch('evaluating', [file('a', 'archiving')])));
        expect(view.title).toBe('Saving evaluation results');
    });

    it('flags upload errors as issues and marks the batch as needing attention', () => {
        const view = deriveActivity(
            input(batch('evaluating', [file('a', 'awaiting_upload')]), { uploadErrors: { a: 'Upload failed' } })
        );
        expect(view.issues.map((row) => row.id)).toEqual(['a']);
        expect(view.failed).toBe(true);
        expect(view.title).toBe('Your submission needs attention');
    });

    it('does not mark the batch failed while a storage retry is requested', () => {
        const view = deriveActivity(
            input(
                batch('failed', [], {
                    storageRecovery: { state: 'retrying', retryRequested: true } as Batch['storageRecovery'],
                })
            )
        );
        expect(view.failed).toBe(false);
        expect(view.title).toBe('Retrying result storage');
    });

    it('explains a stopped storage recovery depending on whether a retry is possible', () => {
        const stopped = (canRetry: boolean) =>
            deriveActivity(
                input(
                    batch('evaluating', [file('a', 'complete')], {
                        storageRecovery: { state: 'exhausted', canRetry } as Batch['storageRecovery'],
                    })
                )
            );
        expect(stopped(true).storageStopped).toBe(true);
        expect(stopped(true).subtitle).toContain('Try again below');
        expect(stopped(false).subtitle).toContain('Contact support');
    });

    it('titles the upload stage by whether an upload is running', () => {
        const waiting = batch('evaluating', [file('a', 'awaiting_upload')]);
        expect(deriveActivity(input(waiting)).title).toBe('Waiting for your files');
        expect(deriveActivity(input(waiting, { busy: true, progress: { a: 40 } })).title).toBe(
            'Uploading your predictions'
        );
    });

    it('adds partial upload progress to the uploaded count', () => {
        const view = deriveActivity(
            input(batch('evaluating', [file('a', 'queued'), file('b', 'awaiting_upload')]), { progress: { b: 50 } })
        );
        expect(view.uploaded).toBe(1);
        expect(view.uploadedProgress).toBe(1.5);
    });

    it('reports a completed batch', () => {
        const view = deriveActivity(input(batch('complete', [file('a', 'complete')])));
        expect(view).toMatchObject({ complete: true, title: 'Your results are ready', phase: 4 });
    });
});
