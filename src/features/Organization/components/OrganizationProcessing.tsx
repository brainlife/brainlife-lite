import { Box, Button, Chip, Stack, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import PageSection from '@/components/Layout/PageSection';
import type { IPipelineStatus } from '@/domains/organization/organizationQueries';
import { useStandardPipelineMutations } from '@/domains/pipeline/useStandardPipelineMutations';
import { stepShares, stepText } from './OrganizationOverview.helpers';
import ShareBar from './ShareBar';

/** Standard pipelines, step by step: tasks done, running, waiting and failed across the projects in scope. */
function OrganizationProcessing({
    organizationId,
    pipelines,
}: {
    organizationId: string;
    pipelines: IPipelineStatus[];
}) {
    const { retry } = useStandardPipelineMutations(organizationId);
    const { enqueueSnackbar } = useSnackbar();
    if (!pipelines.length) return null;
    const handleRetry = (id: string, step: string) =>
        retry.mutate(
            { id, step },
            {
                onSuccess: ({ retried }) =>
                    enqueueSnackbar(`${retried} failed ${retried === 1 ? 'task' : 'tasks'} sent again`, {
                        variant: 'success',
                    }),
                onError: () => enqueueSnackbar('Could not retry the failed tasks', { variant: 'error' }),
            }
        );
    return (
        <PageSection title="Processing">
            <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 1 }}>
                Standard pipelines run automatically in every project in scope. Counts only: no data is shown.
            </Typography>
            <Stack spacing={2}>
                {pipelines.map((pipeline) => (
                    <Box key={pipeline.id} component="section" aria-label={pipeline.name}>
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                            <Typography variant="subtitle2">{pipeline.name}</Typography>
                            {!pipeline.active ? <Chip size="small" color="warning" label="Paused" /> : null}
                            {pipeline.paused_projects ? (
                                <Chip
                                    size="small"
                                    variant="outlined"
                                    label={`Paused in ${pipeline.paused_projects} ${pipeline.paused_projects === 1 ? 'project' : 'projects'} by the project admin`}
                                />
                            ) : null}
                        </Stack>
                        <Stack spacing={1}>
                            {pipeline.steps.map((step) => (
                                <Box key={step.step}>
                                    <Stack
                                        direction="row"
                                        justifyContent="space-between"
                                        spacing={1}
                                        alignItems="center"
                                    >
                                        <Typography variant="body2" noWrap>
                                            {step.name || step.app_name || 'Step'}
                                        </Typography>
                                        <Stack direction="row" spacing={1} alignItems="center">
                                            <Typography
                                                variant="data"
                                                color={step.failed ? 'error.main' : 'text.secondary'}
                                            >
                                                {stepText(step)}
                                            </Typography>
                                            {step.failed ? (
                                                <Button
                                                    size="small"
                                                    onClick={() => handleRetry(pipeline.id, step.step)}
                                                    disabled={retry.isPending}
                                                    sx={{ textTransform: 'none' }}
                                                >
                                                    Retry failed
                                                </Button>
                                            ) : null}
                                        </Stack>
                                    </Stack>
                                    <ShareBar parts={stepShares(step)} />
                                </Box>
                            ))}
                        </Stack>
                    </Box>
                ))}
            </Stack>
        </PageSection>
    );
}

export default OrganizationProcessing;
