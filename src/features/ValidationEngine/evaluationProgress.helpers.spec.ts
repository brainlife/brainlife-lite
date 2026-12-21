import { describe, expect, it } from 'vitest';
import { Batch, Submission } from '@/domains/validation/validationEngine';
import { deriveActivity, fileLabels, filterActivityFiles, isFileDone, phaseOf } from './evaluationProgress.helpers';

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
        ['evaluating', [file('a', 'queued'), file('b', 'evaluating')], 1],
        ['evaluating', [file('a', 'staging'), file('b', 'evaluating')], 1],
        ['evaluating', [file('a', 'provisioning'), file('b', 'evaluating')], 1],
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

    const recovery = (state: string, canRetry = false) => ({ state, canRetry }) as unknown as Batch['storageRecovery'];

    it.each(['failed', 'needs_attention'])('reads a %s file as an issue and marks the batch failed', (status) => {
        const view = deriveActivity(input(batch('evaluating', [file('a', status), file('b', 'evaluating')])));
        expect(view.issues.map((row) => row.id)).toEqual(['a']);
        expect(view.failed).toBe(true);
        expect(view.title).toBe('Your submission needs attention');
        expect(view.subtitle).toBe('Open the file details to see what needs fixing. Completed work is kept.');
    });

    it.each(['failed', 'needs_attention'])('marks a %s batch failed even without file issues', (status) => {
        const view = deriveActivity(input(batch(status, [file('a', 'evaluating')])));
        expect(view.issues).toEqual([]);
        expect(view.failed).toBe(true);
    });

    it.each(['waiting', 'retrying', 'ready'])('treats storage state %s as recovering', (state) => {
        const view = deriveActivity(
            input(batch('evaluating', [file('a', 'complete')], { storageRecovery: recovery(state) }))
        );
        expect(view.title).toBe('Retrying result storage');
        expect(view.subtitle).toBe(
            'Completed evaluations are kept. We’ll continue automatically when the results are saved.'
        );
        expect(view.storageStopped).toBe(false);
    });

    it.each(['exhausted', 'blocked'])('treats storage state %s as stopped', (state) => {
        const view = deriveActivity(
            input(batch('evaluating', [file('a', 'complete')], { storageRecovery: recovery(state, true) }))
        );
        expect(view.storageStopped).toBe(true);
        expect(view.title).toBe('We couldn’t finish saving your results');
        expect(view.subtitle).toBe(
            'Automatic retries did not finish saving the results. Try again below; no new upload is needed.'
        );
        const noRetry = deriveActivity(
            input(batch('evaluating', [file('a', 'complete')], { storageRecovery: recovery(state, false) }))
        );
        expect(noRetry.subtitle).toBe(
            'Contact support with the submission ID below. Your completed evaluations are kept; no new upload is needed.'
        );
    });

    it('does not count a provisioning or awaiting file as uploaded', () => {
        const view = deriveActivity(
            input(batch('evaluating', [file('a', 'provisioning'), file('b', 'awaiting_upload'), file('c', 'queued')]))
        );
        expect(view.uploaded).toBe(1);
        expect(view.uploadedProgress).toBe(1);
    });

    it('prepares a provisioning batch', () => {
        const view = deriveActivity(input(batch('provisioning', [])));
        expect(view.title).toBe('Preparing your submission');
        expect(view.subtitle).toBe('We’re saving the final scores to your team’s project.');
    });

    it('says the upload is waiting when busy without progress or when progress exists but nothing is busy', () => {
        const waiting = batch('evaluating', [file('a', 'awaiting_upload')]);
        const idle = deriveActivity(input(waiting, { busy: true, progress: {} }));
        expect(idle.title).toBe('Waiting for your files');
        expect(idle.subtitle).toBe('Keep this page open until all uploads finish.');
        expect(deriveActivity(input(waiting, { busy: false, progress: { a: 40 } })).title).toBe(
            'Waiting for your files'
        );
    });

    it('describes each stage after the upload', () => {
        const checking = deriveActivity(input(batch('evaluating', [file('a', 'queued')])));
        expect([checking.phase, checking.title, checking.subtitle]).toEqual([
            1,
            'Checking your predictions',
            'We’re checking each file before evaluation.',
        ]);
        const saving = deriveActivity(input(batch('evaluating', [file('a', 'archiving')])));
        expect(saving.subtitle).toBe(
            'The evaluations are complete. We’re saving each result before combining the scores.'
        );
        const combining = deriveActivity(input(batch('aggregating', [file('a', 'evaluating')])));
        expect([combining.phase, combining.title, combining.subtitle]).toEqual([
            3,
            'Combining your scores',
            'We’re calculating your average scores across all images.',
        ]);
        const finishing = deriveActivity(input(batch('archiving', [file('a', 'complete')])));
        expect([finishing.phase, finishing.title, finishing.subtitle]).toEqual([
            4,
            'Saving your results',
            'We’re saving the final scores to your team’s project.',
        ]);
    });

    it('has the idle and complete subtitles', () => {
        expect(deriveActivity(input()).subtitle).toBe('Submit your predictions to follow every stage here.');
        expect(deriveActivity(input(batch('complete', [file('a', 'complete')]))).subtitle).toBe(
            'Your scores are saved. Compare your team’s latest complete result on the leaderboard.'
        );
    });
});

describe('isFileDone', () => {
    it.each([
        ['complete', undefined, true],
        ['archiving', undefined, true],
        ['evaluating', undefined, false],
        ['evaluating', { state: 'waiting' }, true],
    ])('reads a %s file with recovery %j as done: %s', (status, storageRecovery, expected) => {
        expect(isFileDone(file('a', status, { storageRecovery } as Partial<Submission>))).toBe(expected);
    });
});

describe('filterActivityFiles', () => {
    const files = [
        file('a', 'failed', { filename: 'Alpha.nii.gz' }),
        file('b', 'complete', { filename: 'beta.nii.gz' }),
    ];
    it('keeps every file when nothing narrows the list', () => {
        expect(filterActivityFiles(files, [files[0]], false, '').map((row) => row.id)).toEqual(['a', 'b']);
    });
    it('keeps only files with issues when asked', () => {
        expect(filterActivityFiles(files, [files[0]], true, '').map((row) => row.id)).toEqual(['a']);
    });
    it('searches the file name ignoring case', () => {
        expect(filterActivityFiles(files, [], false, 'BETA').map((row) => row.id)).toEqual(['b']);
    });
    it('combines both filters', () => {
        expect(filterActivityFiles(files, [files[0]], true, 'beta')).toEqual([]);
    });
});

describe('fileLabels', () => {
    it('words every file status for the user', () => {
        expect(fileLabels).toEqual({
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
        });
    });
});
