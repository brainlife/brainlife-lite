import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { Batch, EngineConfig, engineApi, Submission } from '@/domains/validation/validationEngine';
import { useValidationSubmission } from './useValidationSubmission';

vi.mock('@/domains/validation/validationEngine', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@/domains/validation/validationEngine')>();
    return {
        ...actual,
        engineApi: {
            teamAccess: vi.fn(),
            requestTeamAccess: vi.fn(),
            review: vi.fn(),
            createBatch: vi.fn(),
            upload: vi.fn(),
            completeUpload: vi.fn(),
        },
    };
});

const api = vi.mocked(engineApi);
const NAME = 'sub-01_stain-PV_seg-White_desc-pred_SPIM.nii.gz';
const config: EngineConfig = {
    ready: true,
    version: 3,
    challengeRevision: 'rev-1',
    datatypes: [{ id: 'mask', name: 'neuro/mask', label: 'Mask', supported: true, groundTruthDatatypes: [] }],
};
const fileList = (...files: File[]) => files as unknown as FileList;
const image = (name = NAME) => new File(['x'], name);
const row = (overrides: Partial<Submission> = {}): Submission => ({
    id: 'row-1',
    team: 'Team',
    subject: '01',
    datatype: 'mask',
    filename: NAME,
    status: 'awaiting_upload',
    createdAt: '',
    provider: 'local',
    ...overrides,
});
const batch = (files: Submission[] = []): Batch => ({
    id: 'batch-1',
    team: 'Team',
    description: 'Method',
    status: 'queued',
    fileCount: files.length,
    files,
    createdAt: '',
    comparisonKey: '',
});

function setup(
    options: { batches?: Batch[]; config?: EngineConfig | null; onSubmitted?: (batch: Batch) => void } = {}
) {
    const engineConfig = options.config === null ? undefined : options.config ?? config;
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const onSubmitted = options.onSubmitted ?? vi.fn();
    const hook = renderHook(
        ({ batches }: { batches?: Batch[] }) =>
            useValidationSubmission({ account: 7, config: engineConfig, batches, onSubmitted }),
        {
            initialProps: { batches: options.batches },
            wrapper: ({ children }: PropsWithChildren) => (
                <QueryClientProvider client={client}>{children}</QueryClientProvider>
            ),
        }
    );
    return { ...hook, client, onSubmitted };
}

function deferred<T>() {
    let resolve!: (value: T) => void;
    const promise = new Promise<T>((done) => {
        resolve = done;
    });
    return { promise, resolve };
}

async function fillTeam(result: ReturnType<typeof setup>['result']) {
    act(() => {
        result.current.setTeam(' Team ');
        result.current.setDescription(' Method ');
    });
    await waitFor(() => expect(result.current.accessAllowed).toBe(true));
}

beforeEach(() => {
    vi.resetAllMocks();
    api.teamAccess.mockResolvedValue({ status: 'approved' });
    api.review.mockResolvedValue({ complete: true, results: [{ filename: NAME, valid: true }] } as never);
    api.upload.mockResolvedValue(undefined as never);
    api.completeUpload.mockResolvedValue(undefined as never);
});

describe('useValidationSubmission', () => {
    it('adds the chosen predictions as mask entries and clears the confirmation', () => {
        const { result } = setup();
        act(() => result.current.setConfirmed(true));
        act(() => result.current.addFiles(fileList(image(`b-${NAME}`), image(NAME), new File(['x'], 'notes.txt'))));
        expect(result.current.entries.map((entry) => entry.source.filename)).toEqual([`b-${NAME}`, NAME]);
        expect(result.current.entries.every((entry) => entry.datatype === 'mask' && !!entry.file)).toBe(true);
        expect(result.current.error).toBe('1 other file(s) were skipped. Only .nii.gz predictions are used.');
        expect(result.current.confirmed).toBe(false);
    });

    it('keeps the entries and shows an error when the choice has no predictions', () => {
        const { result } = setup();
        act(() => result.current.addFiles(fileList(image())));
        act(() => result.current.addFiles(fileList(new File(['x'], 'notes.txt'))));
        expect(result.current.entries).toHaveLength(1);
        expect(result.current.error).toMatch(/1–1,000 compressed NIfTI/);
        act(() => result.current.addFiles(null));
        expect(result.current.entries).toHaveLength(1);
    });

    it('removes one entry and clears the confirmation', () => {
        const { result } = setup();
        act(() => result.current.addFiles(fileList(image(), image(`b-${NAME}`))));
        act(() => result.current.setConfirmed(true));
        act(() => result.current.removeEntry(result.current.entries[0].key));
        expect(result.current.entries.map((entry) => entry.source.filename)).toEqual([NAME]);
        expect(result.current.confirmed).toBe(false);
    });

    it('checks team access for the trimmed team name', async () => {
        const { result } = setup();
        expect(result.current.teamStepComplete).toBe(false);
        await fillTeam(result);
        expect(api.teamAccess).toHaveBeenCalledWith('Team');
        expect(result.current.teamStepComplete).toBe(true);
    });

    it.each(['required', 'pending', 'rejected'] as const)(
        'does not allow a team whose access is %s',
        async (status) => {
            api.teamAccess.mockResolvedValue({ status });
            const { result } = setup();
            act(() => result.current.setTeam('Team'));
            await waitFor(() => expect(result.current.teamAccess.data?.status).toBe(status));
            expect(result.current.accessAllowed).toBe(false);
        }
    );

    it('shows an error when an access request fails', async () => {
        api.teamAccess.mockResolvedValue({ status: 'required' });
        api.requestTeamAccess.mockRejectedValue(new Error('Request failed'));
        const { result } = setup();
        act(() => result.current.setTeam('Team'));
        act(() => result.current.requestTeamAccess());
        await waitFor(() => expect(result.current.error).toBe('Request failed'));
        expect(api.requestTeamAccess).toHaveBeenCalledWith('Team');
    });

    it('reviews valid filenames and is ready once the review passes and the user confirms', async () => {
        const { result } = setup();
        await fillTeam(result);
        act(() => result.current.addFiles(fileList(image())));
        await waitFor(() => expect(result.current.filesReady).toBe(true));
        expect(api.review).toHaveBeenCalledWith(
            [{ datatype: 'mask', source: expect.objectContaining({ filename: NAME }) }],
            'rev-1'
        );
        expect(result.current.ready).toBe(false);
        act(() => result.current.setConfirmed(true));
        expect(result.current.ready).toBe(true);
    });

    it('does not review a file whose name has an issue', async () => {
        const { result } = setup();
        await fillTeam(result);
        act(() => result.current.addFiles(fileList(image('mask.nii.gz'))));
        expect(result.current.entries).toHaveLength(1);
        expect(api.review).not.toHaveBeenCalled();
        expect(result.current.filesReady).toBe(false);
    });

    it('flags duplicate names and comparisons', () => {
        const { result } = setup();
        act(() =>
            result.current.addFiles(
                fileList(image(), image('sub-01_stain-PV_seg-White_method-B_desc-pred_SPIM.nii.gz'))
            )
        );
        expect(result.current.duplicateComparisons).toBe(true);
        expect(result.current.duplicateNames.size).toBe(0);
    });

    it('creates the batch, reports it, then uploads the files it waits for', async () => {
        const created = batch([row()]);
        api.createBatch.mockResolvedValue(created);
        const { result, onSubmitted } = setup();
        await fillTeam(result);
        act(() => result.current.addFiles(fileList(image())));
        await act(() => result.current.start());

        expect(api.createBatch).toHaveBeenCalledWith(
            {
                team: 'Team',
                description: 'Method',
                challengeRevision: 'rev-1',
                files: [{ datatype: 'mask', source: expect.objectContaining({ filename: NAME }) }],
            },
            expect.any(String)
        );
        expect(onSubmitted).toHaveBeenCalledWith(created);
        expect(result.current.submitted).toBe(created);
        expect(result.current.locked).toBe(true);
        await waitFor(() => expect(api.completeUpload).toHaveBeenCalledWith('row-1'));
        expect(api.upload).toHaveBeenCalledWith('row-1', 'image', result.current.entries[0].file, expect.any(Function));
        await waitFor(() => expect(result.current.progress['row-1']).toBe(100));
        expect(result.current.busy).toBe(false);
        expect(api.completeUpload).toHaveBeenCalledTimes(1);
    });

    it('shows an error and stays open when the batch cannot be created', async () => {
        api.createBatch.mockRejectedValue(new Error('No capacity'));
        const { result, onSubmitted } = setup();
        await act(() => result.current.start());
        expect(result.current.error).toBe('No capacity');
        expect(result.current.busy).toBe(false);
        expect(result.current.submitted).toBeUndefined();
        expect(onSubmitted).not.toHaveBeenCalled();
    });

    it('follows the loaded copy of the submitted batch', async () => {
        const created = batch();
        api.createBatch.mockResolvedValue(created);
        const { result, rerender } = setup();
        await act(() => result.current.start());
        expect(result.current.current).toBe(created);
        const loaded = { ...created, status: 'complete' };
        rerender({ batches: [loaded] });
        expect(result.current.current).toBe(loaded);
    });

    it('records an upload error, then lets the user resume with the right files', async () => {
        api.createBatch.mockResolvedValue(batch([row()]));
        api.upload.mockRejectedValueOnce(new Error('Network down'));
        const { result } = setup();
        act(() => result.current.addFiles(fileList(image())));
        await act(() => result.current.start());
        await waitFor(() => expect(result.current.uploadErrors['row-1']).toBe('Network down'));
        await waitFor(() => expect(result.current.busy).toBe(false));
        expect(result.current.canResume(row())).toBe(true);
        expect(result.current.canResume(row({ status: 'queued' }))).toBe(false);

        act(() => result.current.resumeUpload(row(), [new File(['x'], 'other.nii.gz')]));
        expect(result.current.uploadErrors['row-1']).toBe('Choose the original image and its label.json if required.');
        expect(api.upload).toHaveBeenCalledTimes(1);

        const retry = image();
        act(() => result.current.resumeUpload(row(), [retry]));
        await waitFor(() => expect(api.completeUpload).toHaveBeenCalledWith('row-1'));
        expect(api.upload).toHaveBeenLastCalledWith('row-1', 'image', retry, expect.any(Function));
        await waitFor(() => expect(result.current.busy).toBe(false));
        expect(result.current.uploadErrors['row-1']).toBe('');
        expect(result.current.canResume(row())).toBe(false);
    });

    it('uploads label.json only for rows that need a label', async () => {
        api.createBatch.mockResolvedValue(batch([row({ id: 'a', provider: 'dandi', labelRequired: true })]));
        const { result } = setup();
        await act(() => result.current.start());
        const label = new File(['{}'], 'label.json');
        act(() => result.current.resumeUpload(row({ id: 'a', provider: 'dandi', labelRequired: true }), [label]));
        await waitFor(() => expect(api.completeUpload).toHaveBeenCalledWith('a'));
        expect(api.upload).toHaveBeenCalledTimes(1);
        expect(api.upload).toHaveBeenCalledWith('a', 'label', label, expect.any(Function));
    });

    it('does not offer a resume for a row it is still uploading', async () => {
        api.createBatch.mockResolvedValue(batch([row()]));
        const { result } = setup();
        act(() => result.current.addFiles(fileList(image())));
        await act(() => result.current.start());
        await waitFor(() => expect(result.current.busy).toBe(false));
        expect(result.current.canResume(row())).toBe(false);
    });

    it('resets the draft and uses a new batch key for the next submission', async () => {
        api.createBatch.mockResolvedValue(batch());
        const { result } = setup();
        act(() => result.current.addFiles(fileList(image())));
        act(() => result.current.setStep(2));
        await act(() => result.current.start());
        act(() => result.current.setError('Old error'));
        act(() => result.current.reset());

        expect(result.current.entries).toEqual([]);
        expect(result.current.submitted).toBeUndefined();
        expect(result.current.step).toBe(0);
        expect(result.current.error).toBe('');
        expect(result.current.confirmed).toBe(false);
        await act(() => result.current.start());
        const [first, second] = api.createBatch.mock.calls.map((call) => call[1]);
        expect(second).not.toBe(first);
    });

    it('keeps the batch key when a creation is retried without a reset', async () => {
        api.createBatch.mockRejectedValueOnce(new Error('Timeout')).mockResolvedValueOnce(batch());
        const { result } = setup();
        await act(() => result.current.start());
        await act(() => result.current.start());
        const [first, second] = api.createBatch.mock.calls.map((call) => call[1]);
        expect(second).toBe(first);
    });

    it('starts with an empty, unconfirmed draft', () => {
        const { result } = setup();
        expect(result.current.team).toBe('');
        expect(result.current.description).toBe('');
        expect(result.current.step).toBe(0);
        expect(result.current.confirmed).toBe(false);
        expect(result.current.busy).toBe(false);
        expect(result.current.locked).toBe(false);
        expect(result.current.error).toBe('');
    });

    it('works while the config is still loading and batches load before any submission', () => {
        const { result } = setup({ config: null, batches: [batch([row()])] });
        expect(result.current.current).toBeUndefined();
        expect(result.current.maskType).toBeUndefined();
        act(() => result.current.addFiles(fileList(image())));
        expect(result.current.entries[0].datatype).toBe('');
        expect(result.current.filesReady).toBe(false);
        expect(api.review).not.toHaveBeenCalled();
    });

    it('picks the supported mask datatype', () => {
        const { result } = setup({
            config: {
                ...config,
                datatypes: [
                    { id: 'old', name: 'neuro/mask', label: 'Old', supported: false, groundTruthDatatypes: [] },
                    { id: 'other', name: 'neuro/other', label: 'Other', supported: true, groundTruthDatatypes: [] },
                    ...config.datatypes,
                ],
            },
        });
        expect(result.current.maskType?.id).toBe('mask');
    });

    it('stores each chosen file as a local source', () => {
        const { result } = setup();
        const chosen = image();
        act(() => result.current.addFiles(fileList(chosen)));
        expect(result.current.entries[0].source).toEqual({ provider: 'local', filename: NAME, size: chosen.size });
    });

    it('does not review a list that mixes good and bad filenames', async () => {
        const { result } = setup();
        await fillTeam(result);
        act(() => result.current.addFiles(fileList(image(), image('mask.nii.gz'))));
        expect(result.current.entries).toHaveLength(2);
        expect(api.review).not.toHaveBeenCalled();
    });

    it('allows a new team and skips the access check for a blank name', async () => {
        api.teamAccess.mockResolvedValue({ status: 'new' });
        const { result } = setup();
        act(() => result.current.setTeam('   '));
        expect(result.current.teamAccess.fetchStatus).toBe('idle');
        expect(api.teamAccess).not.toHaveBeenCalled();
        expect(result.current.accessAllowed).toBe(false);
        act(() => result.current.setTeam('Team'));
        expect(result.current.accessAllowed).toBe(false);
        await waitFor(() => expect(result.current.teamAccess.data?.status).toBe('new'));
        expect(result.current.accessAllowed).toBe(true);
    });

    it('requests access for the trimmed team name and checks access again', async () => {
        api.teamAccess.mockResolvedValue({ status: 'required' });
        api.requestTeamAccess.mockResolvedValue(undefined as never);
        const { result } = setup();
        act(() => result.current.setTeam(' Team '));
        await waitFor(() => expect(result.current.teamAccess.data?.status).toBe('required'));
        const checks = api.teamAccess.mock.calls.length;
        api.teamAccess.mockResolvedValue({ status: 'pending' });
        act(() => result.current.requestTeamAccess());
        await waitFor(() => expect(result.current.teamAccess.data?.status).toBe('pending'));
        expect(api.requestTeamAccess).toHaveBeenCalledWith('Team');
        expect(api.teamAccess.mock.calls.length).toBeGreaterThan(checks);
    });

    it('is busy and locked while the batch is created, and clears an old error', async () => {
        const pending = deferred<Batch>();
        api.createBatch.mockReturnValue(pending.promise);
        const { result } = setup();
        act(() => result.current.setError('Old error'));
        let started!: Promise<void>;
        act(() => {
            started = result.current.start();
        });
        expect(result.current.busy).toBe(true);
        expect(result.current.locked).toBe(true);
        expect(result.current.error).toBe('');
        await act(async () => {
            pending.resolve(batch());
            await started;
        });
        expect(result.current.busy).toBe(false);
    });

    it('refreshes the batch list after creating a batch and after each upload', async () => {
        api.createBatch.mockResolvedValue(batch([row()]));
        const { result, client } = setup();
        const invalidate = vi.spyOn(client, 'invalidateQueries');
        act(() => result.current.addFiles(fileList(image())));
        await act(() => result.current.start());
        expect(invalidate).toHaveBeenCalledWith({ queryKey: ['validation-engine', 'batches', 7] });
        await waitFor(() => expect(invalidate).toHaveBeenCalledTimes(2));
        expect(invalidate).toHaveBeenLastCalledWith({ queryKey: ['validation-engine', 'batches', 7] });
    });

    it('uploads each waiting row with its own file and skips the rest', async () => {
        const second = 'sub-02_stain-PV_seg-White_desc-pred_SPIM.nii.gz';
        const rows = [
            row({ id: 'a' }),
            row({ id: 'b', filename: second }),
            row({ id: 'c', filename: 'sub-03_stain-PV_seg-White_desc-pred_SPIM.nii.gz' }),
            row({ id: 'd', status: 'queued' }),
        ];
        api.createBatch.mockResolvedValue(batch(rows));
        const { result } = setup();
        act(() => result.current.addFiles(fileList(image(), image(second))));
        const [first, other] = result.current.entries.map((entry) => entry.file);
        await act(() => result.current.start());
        await waitFor(() => expect(api.completeUpload).toHaveBeenCalledTimes(2));
        await waitFor(() => expect(result.current.busy).toBe(false));
        const uploads = api.upload.mock.calls.map(([id, , file]) => [id, file]);
        expect(uploads).toEqual(
            expect.arrayContaining([
                ['a', first],
                ['b', other],
            ])
        );
        expect(uploads).toHaveLength(2);
        expect(result.current.canResume(rows[2])).toBe(true);
    });

    it('follows the loaded copy of the submitted batch among others', async () => {
        api.createBatch.mockResolvedValue(batch());
        const { result, rerender } = setup();
        await act(() => result.current.start());
        const loaded = { ...batch(), status: 'complete' };
        rerender({ batches: [{ ...batch(), id: 'other' }, loaded] });
        expect(result.current.current).toBe(loaded);
    });

    it('shows upload progress and stays busy until the upload finishes', async () => {
        api.createBatch.mockResolvedValue(batch([row({ status: 'queued' })]));
        const done = deferred<void>();
        api.upload.mockImplementation(async (_id, _kind, _file, progress) => progress(40));
        api.completeUpload.mockReturnValue(done.promise as never);
        const { result } = setup();
        await act(() => result.current.start());
        act(() => result.current.resumeUpload(row(), [image()]));
        expect(result.current.busy).toBe(true);
        await waitFor(() => expect(result.current.progress['row-1']).toBe(40));
        await act(async () => done.resolve());
        await waitFor(() => expect(result.current.progress['row-1']).toBe(100));
        await waitFor(() => expect(result.current.busy).toBe(false));
    });

    it('does not upload label.json for a row that needs no label', async () => {
        api.createBatch.mockResolvedValue(batch([row({ status: 'queued' })]));
        const { result } = setup();
        await act(() => result.current.start());
        act(() => result.current.resumeUpload(row(), [image(), new File(['{}'], 'label.json')]));
        await waitFor(() => expect(api.completeUpload).toHaveBeenCalledWith('row-1'));
        expect(api.upload).toHaveBeenCalledTimes(1);
        expect(api.upload).toHaveBeenCalledWith('row-1', 'image', expect.any(File), expect.any(Function));
    });
});
