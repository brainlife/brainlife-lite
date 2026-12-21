import { useMemo, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    LinearProgress,
    Paper,
    Stack,
    ThemeProvider,
    Typography,
    createTheme,
    useTheme,
} from '@mui/material';
import { Clock3 } from 'lucide-react';
import Tabs from '@/ui/Tabs';
import { useAuth } from '@/app/AuthContext';
import { Batch, engineError } from '@/domains/validation/validationEngine';
import { ActivityScope, activityCounts, activityRows } from '@/features/ValidationEngine/dashboardData';
import { SubmissionInstructionsModal } from '@/features/ValidationEngine/Submission/SubmissionGuide';
import EngineLeaderboard from '@/features/ValidationEngine/Leaderboard/EngineLeaderboard';
import EvaluationHistory from '@/features/ValidationEngine/Evaluations/EvaluationHistory';
import EvaluationOverview from '@/features/ValidationEngine/Evaluations/EvaluationOverview';
import ValidationEngineIntro from './ValidationEngineIntro';
import SubmissionModal, { ModalContent } from '@/features/ValidationEngine/Submission/SubmissionModal';
import { withSubmittedBatch } from '@/features/ValidationEngine/validationEngine.helpers';
import {
    useLeaderboardRefresh,
    useValidationEngineData,
} from '@/features/ValidationEngine/hooks/useValidationEngineData';
import { useValidationSubmission } from '@/features/ValidationEngine/hooks/useValidationSubmission';

export default function ValidationEnginePage() {
    const { auth } = useAuth();
    const account = auth.payload.sub;
    const isAdmin = auth.payload.scopes?.warehouse?.includes('admin') ?? false;
    const { config, batches, leaderboard, setLeaderboardVisibility } = useValidationEngineData(account, isAdmin);
    const [instructionsOpen, setInstructionsOpen] = useState(false);
    const [activityScope, setActivityScope] = useState<ActivityScope>({ period: '30', team: '', day: '' });
    const [view, setView] = useState('leaderboard');
    const [statusFilter, setStatusFilter] = useState('all');
    // Keep the current content mounted throughout the dialog's exit animation.
    // Closing must not select the evaluation branch or reveal a previously viewed batch.
    const [modal, setModal] = useState<ModalContent>('submission');
    const [modalOpen, setModalOpen] = useState(false);
    const openModal = (content: ModalContent) => {
        setModal(content);
        setModalOpen(true);
    };
    const [viewingId, setViewingId] = useState('');
    const appTheme = useTheme();
    const engineTheme = useMemo(
        () =>
            createTheme(appTheme, {
                components: {
                    MuiButton: { styleOverrides: { root: { textTransform: 'none', borderRadius: 6 } } },
                    MuiTab: { styleOverrides: { root: { textTransform: 'none' } } },
                    MuiLink: { styleOverrides: { root: { fontFamily: appTheme.typography.fontFamily } } },
                },
            }),
        [appTheme]
    );
    const handleBatchSubmitted = (batch: Batch) => {
        setViewingId(batch.id);
        openModal('evaluation');
        setView('evaluations');
        setStatusFilter('all');
    };
    const submission = useValidationSubmission({
        account,
        config: config.data,
        batches: batches.data,
        onSubmitted: handleBatchSubmitted,
    });
    const { busy, current, uploadErrors } = submission;
    const handleNewSubmission = () => {
        if (submission.submitted) submission.reset();
        openModal('submission');
    };
    const allBatches = withSubmittedBatch(batches.data, submission.submitted);
    const viewedBatch = allBatches.find((batch) => batch.id === viewingId);
    useLeaderboardRefresh(account, allBatches);
    const activeCount = activityCounts(allBatches, uploadErrors).active;
    const exploreActivity = (status: string, day = '') => {
        setStatusFilter(status);
        setActivityScope((scope) => ({ ...scope, day }));
        setView('evaluations');
        requestAnimationFrame(() => {
            document.getElementById('evaluations-tab')?.focus();
            document.getElementById('evaluations-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    };
    const activityPanel = (
        <EvaluationOverview
            batches={allBatches}
            loading={batches.isLoading}
            error={batches.error ? engineError(batches.error) : undefined}
            scope={activityScope}
            onScope={setActivityScope}
            onExplore={exploreActivity}
            uploadErrors={uploadErrors}
            onRetry={() => {
                void batches.refetch();
            }}
        />
    );
    return (
        <ThemeProvider theme={engineTheme}>
            <Box
                sx={{
                    py: { xs: 2, md: 3.5 },
                    px: { xs: 2, md: 4 },
                    maxWidth: 1500,
                    mx: 'auto',
                    minWidth: 0,
                    width: '100%',
                    boxSizing: 'border-box',
                    color: 'text.primary',
                    '& .MuiButton-root': { textTransform: 'none', borderRadius: 1.5 },
                    '& .MuiInputBase-root': { borderRadius: 1.5 },
                    '& .MuiButtonBase-root.Mui-focusVisible': {
                        outline: '2px solid var(--mui-palette-primary-main)',
                        outlineOffset: 2,
                    },
                }}
            >
                <Stack spacing={2}>
                    <ValidationEngineIntro
                        submissionDisabled={busy || !!current?.files?.some((row) => row.status === 'awaiting_upload')}
                        onNewSubmission={handleNewSubmission}
                        onOpenGuide={() => setInstructionsOpen(true)}
                    />
                    {config.isLoading && <LinearProgress />}
                    {(config.error || (!config.isLoading && (!config.data?.ready || config.data.version !== 3))) && (
                        <Alert
                            severity="warning"
                            action={
                                <Button
                                    size="small"
                                    onClick={() => {
                                        void config.refetch();
                                    }}
                                >
                                    Retry
                                </Button>
                            }
                        >
                            {config.error
                                ? engineError(config.error)
                                : config.data?.message || 'The updated evaluation service is not ready yet.'}
                        </Alert>
                    )}
                    <Tabs
                        tabs={[
                            { id: 'leaderboard-tab', label: 'Leaderboard', value: 'leaderboard' },
                            {
                                id: 'evaluations-tab',
                                value: 'evaluations',
                                label: (
                                    <Stack
                                        component="span"
                                        direction="row"
                                        gap={1}
                                        rowGap={0.5}
                                        flexWrap="wrap"
                                        justifyContent="center"
                                        alignItems="center"
                                    >
                                        Your evaluations
                                        {!batches.isLoading && !batches.isError && activeCount > 0 && (
                                            <Box
                                                component="span"
                                                sx={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: 0.5,
                                                    fontSize: '.7rem',
                                                    bgcolor: 'action.hover',
                                                    color: 'text.primary',
                                                    px: 0.75,
                                                    py: 0.25,
                                                    borderRadius: 1,
                                                }}
                                            >
                                                <Clock3 size={12} />
                                                {activeCount} active
                                            </Box>
                                        )}
                                    </Stack>
                                ),
                            },
                        ]}
                        value={view}
                        onChange={setView}
                    />
                    <Paper
                        elevation={0}
                        id="leaderboard-panel"
                        hidden={view !== 'leaderboard'}
                        sx={{ p: { xs: 2, md: 2.5 } }}
                    >
                        <EngineLeaderboard
                            isAdmin={isAdmin}
                            onVisibilityChange={setLeaderboardVisibility}
                            batches={leaderboard.data || []}
                            loading={leaderboard.isLoading}
                            onRetry={() => {
                                void leaderboard.refetch();
                            }}
                            error={leaderboard.error ? engineError(leaderboard.error) : undefined}
                        />
                    </Paper>
                    <Paper elevation={0} hidden={view !== 'evaluations'} sx={{ p: { xs: 2, md: 2.5 } }}>
                        {activityPanel}
                    </Paper>
                    <Paper
                        elevation={0}
                        id="evaluations-panel"
                        hidden={view !== 'evaluations'}
                        sx={{ p: { xs: 2, md: 2.5 } }}
                    >
                        <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" mb={2}>
                            <Typography variant="caption" color="text.secondary">
                                Your submissions ·{' '}
                                {activityScope.period === 'all'
                                    ? 'Loaded history'
                                    : `Last ${activityScope.period} days`}{' '}
                                · {activityScope.team || 'All your teams'}
                                {activityScope.day ? ` · ${activityScope.day} UTC` : ''}
                            </Typography>
                            {activityScope.day && (
                                <Button
                                    size="small"
                                    onClick={() => setActivityScope((scope) => ({ ...scope, day: '' }))}
                                >
                                    Clear day filter
                                </Button>
                            )}
                        </Stack>
                        <EvaluationHistory
                            filter={statusFilter}
                            onFilterChange={setStatusFilter}
                            batches={activityRows(allBatches, activityScope)}
                            loading={batches.isLoading}
                            onRetry={() => {
                                void batches.refetch();
                            }}
                            error={batches.error ? engineError(batches.error) : undefined}
                            uploadErrors={uploadErrors}
                            onOpen={(id) => {
                                setViewingId(id);
                                openModal('evaluation');
                            }}
                        />
                    </Paper>
                    <SubmissionModal
                        open={modalOpen}
                        content={modal}
                        onClose={() => setModalOpen(false)}
                        submission={submission}
                        config={config.data}
                        viewingId={viewingId}
                        viewedBatch={viewedBatch}
                        batchesLoading={batches.isLoading}
                        batchesError={batches.error ? engineError(batches.error) : undefined}
                        onOpenGuide={() => setInstructionsOpen(true)}
                        onBackToLeaderboard={() => {
                            setModalOpen(false);
                            setView('leaderboard');
                        }}
                    />
                    <SubmissionInstructionsModal
                        open={instructionsOpen}
                        onClose={() => setInstructionsOpen(false)}
                        aliases={config.data?.anonymousSubjects || []}
                    />
                </Stack>
            </Box>
        </ThemeProvider>
    );
}
