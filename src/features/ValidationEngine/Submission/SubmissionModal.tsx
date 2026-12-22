import { Alert, Button, Stack, Step, StepButton, Stepper, Typography } from '@mui/material';
import { ArrowRight } from 'lucide-react';
import BaseModal from '@/ui/Layout/BaseModal';
import { Batch, EngineConfig, Submission } from '@/domains/validation/validationEngine';
import EvaluationActivity from './EvaluationActivity';
import SubmissionTeamStep from './SubmissionTeamStep';
import SubmissionFilesStep from './SubmissionFilesStep';
import SubmissionReviewStep from './SubmissionReviewStep';
import {
    canContinue,
    modalFooterHint,
    submissionActionLabel,
} from '@/features/ValidationEngine/validationEngine.helpers';
import type { ValidationSubmission } from '@/features/ValidationEngine/hooks/useValidationSubmission';

export type ModalContent = 'submission' | 'evaluation';

type Props = {
    open: boolean;
    content: ModalContent;
    onClose: () => void;
    submission: ValidationSubmission;
    config?: EngineConfig;
    viewingId: string;
    viewedBatch?: Batch;
    batchesLoading: boolean;
    batchesError?: string;
    onOpenGuide: () => void;
    onBackToLeaderboard: () => void;
};

function ResumeUploadButton({ row, submission }: { row: Submission; submission: ValidationSubmission }) {
    if (!submission.canResume(row)) return null;
    return (
        <Button component="label" size="small">
            Resume upload
            <input
                hidden
                type="file"
                multiple
                accept=".nii.gz,.json"
                onChange={(event) => submission.resumeUpload(row, Array.from(event.target.files || []))}
            />
        </Button>
    );
}

function modalDescription(content: ModalContent, viewedBatch?: Batch) {
    if (content === 'submission') return 'Axonal segmentation · NIfTI masks (.nii.gz)';
    return viewedBatch?.status === 'complete' ? 'Completed evaluation · saved results' : 'Live evaluation tracking';
}

function SubmissionStep({ submission, config, onOpenGuide }: Pick<Props, 'submission' | 'config' | 'onOpenGuide'>) {
    if (submission.step === 0) return <SubmissionTeamStep submission={submission} onOpenGuide={onOpenGuide} />;
    if (submission.step === 1) return <SubmissionFilesStep submission={submission} config={config} />;
    return <SubmissionReviewStep submission={submission} />;
}

/** The new-submission wizard and the evaluation view, which share one dialog. */
export default function SubmissionModal({
    open,
    content,
    onClose,
    submission,
    config,
    viewingId,
    viewedBatch,
    batchesLoading,
    batchesError,
    onOpenGuide,
    onBackToLeaderboard,
}: Props) {
    const { step, setStep, busy, locked, error, setError, teamStepComplete, filesReady } = submission;
    return (
        <BaseModal
            open={open}
            onClose={onClose}
            maxWidth="md"
            title={content === 'submission' ? 'New submission' : viewedBatch?.team || 'Evaluation'}
            description={modalDescription(content, viewedBatch)}
            body={
                <>
                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
                            {error}
                        </Alert>
                    )}
                    {content === 'submission' ? (
                        <>
                            <Stepper
                                activeStep={step}
                                sx={{
                                    mt: 1,
                                    mb: 3,
                                    pb: 2.5,
                                    borderBottom: '1px solid',
                                    borderColor: 'divider',
                                    '& .MuiStepLabel-label': { fontSize: '0.8rem' },
                                    '& .MuiStepIcon-root.Mui-active': { color: 'primary.dark' },
                                }}
                            >
                                <Step>
                                    <StepButton onClick={() => setStep(0)}>Team</StepButton>
                                </Step>
                                <Step>
                                    <StepButton disabled={!teamStepComplete} onClick={() => setStep(1)}>
                                        Files
                                    </StepButton>
                                </Step>
                                <Step>
                                    <StepButton disabled={!filesReady} onClick={() => setStep(2)}>
                                        Review
                                    </StepButton>
                                </Step>
                            </Stepper>
                            <SubmissionStep submission={submission} config={config} onOpenGuide={onOpenGuide} />
                        </>
                    ) : (
                        <EvaluationActivity
                            key={viewingId}
                            batches={viewedBatch ? [viewedBatch] : []}
                            preferredId={viewingId}
                            loading={batchesLoading}
                            error={batchesError}
                            busy={busy}
                            progress={submission.progress}
                            uploadErrors={submission.uploadErrors}
                            renderResume={(row) => <ResumeUploadButton row={row} submission={submission} />}
                        />
                    )}
                </>
            }
            actions={
                <Stack
                    direction="row"
                    spacing={1.5}
                    alignItems="center"
                    justifyContent="space-between"
                    flexWrap="wrap"
                    sx={{ width: '100%' }}
                >
                    <Typography variant="caption" color="text.secondary" sx={{ flex: '1 1 180px' }}>
                        {modalFooterHint(busy, content, viewedBatch)}
                    </Typography>
                    {content === 'submission' ? (
                        <Stack direction="row" spacing={1} sx={{ flexShrink: 0, ml: 'auto' }}>
                            {step > 0 && (
                                <Button disabled={locked} onClick={() => setStep(step - 1)}>
                                    {step === 2 ? 'Back to files' : 'Back'}
                                </Button>
                            )}
                            <Button
                                variant="contained"
                                endIcon={step === 1 ? <ArrowRight size={16} /> : undefined}
                                disabled={
                                    !canContinue({
                                        step,
                                        locked,
                                        teamStepComplete,
                                        filesReady,
                                        ready: submission.ready,
                                    })
                                }
                                onClick={() => (step < 2 ? setStep(step + 1) : void submission.start())}
                            >
                                {submissionActionLabel(step, busy)}
                            </Button>
                        </Stack>
                    ) : (
                        <Button onClick={onBackToLeaderboard} sx={{ flexShrink: 0 }}>
                            Back to leaderboard
                        </Button>
                    )}
                </Stack>
            }
        />
    );
}
