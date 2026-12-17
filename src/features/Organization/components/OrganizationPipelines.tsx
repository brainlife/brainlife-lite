import { useState } from 'react';
import { Alert, Button, Chip, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { IStandardPipeline, standardPipelineQueries } from '@/domains/pipeline/standardPipelineQueries';
import { useStandardPipelineMutations } from '@/domains/pipeline/useStandardPipelineMutations';
import { pipelineSummary } from '../OrganizationPipelines.helpers';
import StandardPipelineDialog from './StandardPipelineDialog';

/** A lab's or center's standard pipelines: directors set them up; managers and project members see them. */
function OrganizationPipelines({ organizationId, kind }: { organizationId: string; kind: 'lab' | 'center' }) {
    const { data, isLoading, error } = useQuery(standardPipelineQueries.list(organizationId));
    const { update, remove } = useStandardPipelineMutations(organizationId);
    const { enqueueSnackbar } = useSnackbar();
    const [editing, setEditing] = useState<IStandardPipeline | 'new' | null>(null);

    if (isLoading) return <CircularProgress size={24} />;
    if (error || !data) return <Alert severity="error">There was an error loading the standard pipelines.</Alert>;
    const scope = kind === 'center' ? 'every project of this center and its labs' : 'every project of this lab';
    const failed = () => enqueueSnackbar('Could not change the pipeline', { variant: 'error' });

    return (
        <Stack spacing={1}>
            <Typography variant="body2" color="text.secondary">
                A standard pipeline runs automatically in {scope}, under the {kind}'s robot account. Its status shows on
                the Overview as counts; nobody here sees the data.
            </Typography>
            {data.can_edit ? (
                <Button
                    size="small"
                    variant="outlined"
                    onClick={() => setEditing('new')}
                    sx={{ alignSelf: 'flex-start' }}
                >
                    New standard pipeline
                </Button>
            ) : null}
            {data.pipelines.length === 0 ? <Alert severity="info">No standard pipelines yet.</Alert> : null}
            {data.pipelines.map((pipeline) => (
                <Paper key={pipeline._id} elevation={0} sx={{ p: 2 }}>
                    <Stack direction="row" spacing={1} useFlexGap alignItems="center" flexWrap="wrap">
                        <Typography variant="subtitle1" color="primary.main">
                            {pipeline.name}
                        </Typography>
                        <Chip size="small" label={`v${pipeline.version}`} />
                        {!pipeline.active ? <Chip size="small" color="warning" label="Paused" /> : null}
                        <Typography variant="body2" color="text.secondary">
                            {pipelineSummary(pipeline)}
                        </Typography>
                        {data.can_edit ? (
                            <Stack direction="row" spacing={1} sx={{ ml: 'auto' }}>
                                {pipeline.active ? (
                                    <Button size="small" onClick={() => setEditing(pipeline)}>
                                        Edit
                                    </Button>
                                ) : null}
                                <Button
                                    size="small"
                                    onClick={() =>
                                        update.mutate(
                                            { id: pipeline._id, active: !pipeline.active },
                                            { onError: failed }
                                        )
                                    }
                                >
                                    {pipeline.active ? 'Pause everywhere' : 'Resume'}
                                </Button>
                                <Button
                                    size="small"
                                    color="error"
                                    onClick={() => {
                                        if (
                                            window.confirm(
                                                `Stop "${pipeline.name}" in every project? Results already made stay.`
                                            )
                                        ) {
                                            remove.mutate(pipeline._id, { onError: failed });
                                        }
                                    }}
                                >
                                    Remove
                                </Button>
                            </Stack>
                        ) : null}
                    </Stack>
                    {pipeline.description ? (
                        <Typography variant="body2" sx={{ mt: 0.5 }}>
                            {pipeline.description}
                        </Typography>
                    ) : null}
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {pipeline.rules.map((step, i) => `${i + 1}. ${step.name || 'Step'}`).join('  ·  ')}
                    </Typography>
                </Paper>
            ))}
            {editing ? (
                <StandardPipelineDialog
                    organizationId={organizationId}
                    pipeline={editing === 'new' ? undefined : editing}
                    onClose={() => setEditing(null)}
                />
            ) : null}
        </Stack>
    );
}

export default OrganizationPipelines;
