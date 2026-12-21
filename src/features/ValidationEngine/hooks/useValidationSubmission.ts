import { useCallback, useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
    Batch,
    EngineConfig,
    engineApi,
    engineError,
    filenameIssue,
    Source,
    Submission,
} from '@/domains/validation/validationEngine';
import {
    areFilesReady,
    duplicateNameKeys,
    hasDuplicateComparisons,
    isTeamStepComplete,
    pickPredictionImages,
    pickResumeFiles,
} from '@/features/ValidationEngine/validationEngine.helpers';

export type SubmissionEntry = { key: string; source: Source; file?: File; label?: File; datatype: string };

type Options = {
    account: number | undefined;
    config?: EngineConfig;
    batches?: Batch[];
    /** Called once a batch is created, before the batch list refreshes. */
    onSubmitted: (batch: Batch) => void;
};

/** The submission wizard: team, files, review checks, batch creation and the uploads that follow it. */
export function useValidationSubmission({ account, config, batches, onSubmitted }: Options) {
    const cache = useQueryClient();
    const [team, setTeam] = useState('');
    const [description, setDescription] = useState('');
    const [step, setStep] = useState(0);
    const [entries, setEntries] = useState<SubmissionEntry[]>([]);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [confirmed, setConfirmed] = useState(false);
    const [submitted, setSubmitted] = useState<Batch>();
    const [progress, setProgress] = useState<Record<string, number>>({});
    const [uploadErrors, setUploadErrors] = useState<Record<string, string>>({});
    const batchKey = useRef(crypto.randomUUID());
    const attempts = useRef(new Set<string>());
    const teamAccess = useQuery({
        queryKey: ['validation-engine', 'team-access', account, team.trim()],
        queryFn: () => engineApi.teamAccess(team.trim()),
        enabled: !!team.trim(),
        refetchInterval: 5000,
    });
    const accessAllowed = ['new', 'approved'].includes(teamAccess.data?.status || '') && !teamAccess.isError;
    const locked = busy || !!submitted;
    const maskType = config?.datatypes.find((type) => type.name === 'neuro/mask' && type.supported);
    const filesForRequest = entries.map((entry) => ({ datatype: entry.datatype, source: entry.source }));
    const review = useQuery({
        queryKey: ['validation-engine', 'review', account, config?.challengeRevision, filesForRequest],
        queryFn: () => engineApi.review(filesForRequest, config!.challengeRevision!),
        enabled:
            !!config?.challengeRevision &&
            entries.length > 0 &&
            entries.every((entry) => !!entry.datatype && !filenameIssue(entry.source.filename)),
        retry: false,
    });
    const filesReady = areFilesReady({
        config,
        description,
        accessAllowed,
        entries,
        review,
        maskTypeId: maskType?.id,
    });
    const addFiles = (list: FileList | null) => {
        if (!list) return;
        const pick = pickPredictionImages(Array.from(list));
        setError(pick.message);
        if (!pick.images) return;
        setEntries(
            pick.images.map((file) => ({
                key: crypto.randomUUID(),
                file,
                source: { provider: 'local', filename: file.webkitRelativePath || file.name, size: file.size },
                datatype: maskType?.id || '',
            }))
        );
        setConfirmed(false);
    };
    const removeEntry = (key: string) => {
        setEntries((old) => old.filter((item) => item.key !== key));
        setConfirmed(false);
    };
    const requestTeamAccess = () => {
        engineApi
            .requestTeamAccess(team.trim())
            .then(() => teamAccess.refetch())
            .catch((err) => setError(engineError(err)));
    };
    const start = async () => {
        setBusy(true);
        setError('');
        try {
            const batch = await engineApi.createBatch(
                {
                    team: team.trim(),
                    description: description.trim(),
                    challengeRevision: config!.challengeRevision!,
                    files: filesForRequest,
                },
                batchKey.current
            );
            setSubmitted(batch);
            onSubmitted(batch);
            await cache.invalidateQueries({ queryKey: ['validation-engine', 'batches', account] });
        } catch (err) {
            setError(engineError(err));
        } finally {
            setBusy(false);
        }
    };
    const upload = useCallback(
        async (row: Submission, file?: File, label?: File) => {
            try {
                setUploadErrors((old) => ({ ...old, [row.id]: '' }));
                if (file)
                    await engineApi.upload(row.id, 'image', file, (value) =>
                        setProgress((old) => ({ ...old, [row.id]: value }))
                    );
                if (label && row.labelRequired) await engineApi.upload(row.id, 'label', label, () => undefined);
                await engineApi.completeUpload(row.id);
                setProgress((old) => ({ ...old, [row.id]: 100 }));
                await cache.invalidateQueries({ queryKey: ['validation-engine', 'batches', account] });
            } catch (err) {
                setUploadErrors((old) => ({ ...old, [row.id]: engineError(err) }));
            }
        },
        [account, cache]
    );
    const current = batches?.find((batch) => batch.id === submitted?.id) || submitted;
    useEffect(() => {
        if (busy) return;
        const pending = (current?.files || []).filter(
            (row) => row.status === 'awaiting_upload' && !attempts.current.has(row.id)
        );
        if (!pending.length) return;
        const available = pending
            .map((row) => ({ row, entry: entries.find((entry) => entry.source.filename === row.filename) }))
            .filter((pair) => pair.entry && (pair.entry.file || pair.entry.label));
        if (!available.length) return;
        available.forEach(({ row }) => attempts.current.add(row.id));
        // eslint-disable-next-line react-you-might-not-need-an-effect/no-chain-state-updates -- starts uploads to the validation engine server once the refreshed batch lists files awaiting upload
        setBusy(true);
        void (async () => {
            try {
                for (const { row, entry } of available) await upload(row, entry!.file, entry!.label);
            } finally {
                setBusy(false);
            }
        })();
    }, [busy, current, entries, upload]);
    const canResume = (row: Submission) =>
        row.status === 'awaiting_upload' && !busy && (!attempts.current.has(row.id) || !!uploadErrors[row.id]);
    const resumeUpload = (row: Submission, files: File[]) => {
        const picked = pickResumeFiles(row, files);
        if (!picked) {
            setUploadErrors((old) => ({
                ...old,
                [row.id]: 'Choose the original image and its label.json if required.',
            }));
            return;
        }
        attempts.current.add(row.id);
        setBusy(true);
        void upload(row, picked.file, picked.label).finally(() => setBusy(false));
    };
    const reset = () => {
        setEntries([]);
        setSubmitted(undefined);
        setConfirmed(false);
        setStep(0);
        batchKey.current = crypto.randomUUID();
        setError('');
    };
    return {
        team,
        setTeam,
        description,
        setDescription,
        step,
        setStep,
        entries,
        addFiles,
        removeEntry,
        busy,
        error,
        setError,
        confirmed,
        setConfirmed,
        submitted,
        current,
        progress,
        uploadErrors,
        teamAccess,
        accessAllowed,
        requestTeamAccess,
        locked,
        maskType,
        review,
        duplicateNames: duplicateNameKeys(entries),
        duplicateComparisons: hasDuplicateComparisons(entries),
        teamStepComplete: isTeamStepComplete(team, description, accessAllowed),
        filesReady,
        ready: filesReady && confirmed,
        start,
        canResume,
        resumeUpload,
        reset,
    };
}

export type ValidationSubmission = ReturnType<typeof useValidationSubmission>;
