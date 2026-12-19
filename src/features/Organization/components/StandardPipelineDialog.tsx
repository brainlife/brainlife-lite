import { useState } from 'react';
import { Alert, Button, Collapse, Dialog, IconButton, MenuItem, Stack, TextField, Typography } from '@mui/material';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import { useSnackbar } from 'notistack';
import { useQuery } from '@tanstack/react-query';
import { resourceQueries } from '@/domains/resource/resourceQueries';
import BaseModal from '@/ui/Layout/BaseModal';
import type { IStandardPipeline, IStandardStep } from '@/domains/pipeline/standardPipelineQueries';
import { useStandardPipelineMutations } from '@/domains/pipeline/useStandardPipelineMutations';
import { useAuth } from '@/app/AuthContext';
import AddRuleModalSelectApp from '@/composites/AppsPicker/AddRuleModalSelectApp';
import { stepFromApp } from '../OrganizationPipelines.helpers';
import StandardStepSettings from './StandardStepSettings';

/** Create or change a standard pipeline: a name, the resource it prefers, and its steps with their settings. */
function StandardPipelineDialog({
    organizationId,
    pipeline,
    onClose,
}: {
    organizationId: string;
    /** absent for a new pipeline */
    pipeline?: IStandardPipeline;
    onClose: () => void;
}) {
    const { auth } = useAuth();
    const { create, update } = useStandardPipelineMutations(organizationId);
    const { enqueueSnackbar } = useSnackbar();
    const [name, setName] = useState(pipeline?.name ?? '');
    const [description, setDescription] = useState(pipeline?.description ?? '');
    const [steps, setSteps] = useState<IStandardStep[]>(pipeline?.rules ?? []);
    const [picking, setPicking] = useState(false);
    const [resourceId, setResourceId] = useState(pipeline?.resource_id ?? '');
    /** index of the step whose settings are open */
    const [openStep, setOpenStep] = useState<number | null>(null);
    const { data: resourceList } = useQuery(resourceQueries.list());
    const usableResources = (resourceList?.resources ?? []).filter((resource) => resource.active !== false);
    const saving = create.isPending || update.isPending;
    const error = (create.error ?? update.error) as { response?: { data?: { message?: string } } } | null;

    const save = () => {
        // "" clears a saved choice; a new pipeline just leaves it out
        const input = {
            name: name.trim(),
            description,
            rules: steps,
            resource_id: resourceId || (pipeline ? '' : undefined),
        };
        const done = {
            onSuccess: () => {
                enqueueSnackbar(
                    pipeline ? 'Standard pipeline saved' : 'Standard pipeline created: it starts in every project',
                    {
                        variant: 'success',
                    }
                );
                onClose();
            },
        };
        if (pipeline) update.mutate({ id: pipeline._id, ...input }, done);
        else create.mutate(input, done);
    };

    return (
        <>
            <BaseModal
                open
                onClose={onClose}
                maxWidth="sm"
                title={pipeline ? 'Edit standard pipeline' : 'New standard pipeline'}
                description="Runs automatically, under the lab's or center's robot account, in every project in scope, including projects filed later."
                body={
                    <Stack spacing={2}>
                        <TextField
                            label="Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            size="small"
                            required
                        />
                        <TextField
                            label="Description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            size="small"
                            multiline
                        />
                        <TextField
                            select
                            size="small"
                            label="Compute resource"
                            value={resourceId}
                            onChange={(e) => setResourceId(e.target.value)}
                            helperText="Where every step prefers to run. By default brainlife picks among the public resources."
                            slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
                        >
                            <MenuItem value="">Public resources (default)</MenuItem>
                            {usableResources.map((resource) => (
                                <MenuItem key={resource._id} value={resource._id}>
                                    {resource.name}
                                </MenuItem>
                            ))}
                            {resourceId && !usableResources.some((resource) => resource._id === resourceId) ? (
                                <MenuItem value={resourceId}>A resource you cannot see ({resourceId})</MenuItem>
                            ) : null}
                        </TextField>
                        <Stack spacing={1}>
                            <Typography variant="subtitle2">Steps</Typography>
                            {steps.length === 0 ? (
                                <Typography variant="body2" color="text.secondary">
                                    Add the Apps to run, for example QC first, then preprocessing.
                                </Typography>
                            ) : null}
                            {steps.map((step, index) => (
                                <Stack key={step.step ?? `new-${index}`} spacing={1}>
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <TextField
                                            size="small"
                                            label={`Step ${index + 1}`}
                                            value={step.name ?? ''}
                                            onChange={(e) =>
                                                setSteps(
                                                    steps.map((s, i) =>
                                                        i === index ? { ...s, name: e.target.value } : s
                                                    )
                                                )
                                            }
                                            sx={{ flex: 1 }}
                                        />
                                        <Button
                                            size="small"
                                            aria-expanded={openStep === index}
                                            onClick={() => setOpenStep(openStep === index ? null : index)}
                                        >
                                            {openStep === index ? 'Hide settings' : `Settings`}
                                        </Button>
                                        <IconButton
                                            aria-label={`Remove step ${index + 1}`}
                                            onClick={() => {
                                                setSteps(steps.filter((_, i) => i !== index));
                                                setOpenStep(null);
                                            }}
                                        >
                                            <DeleteOutline fontSize="small" />
                                        </IconButton>
                                    </Stack>
                                    <Collapse in={openStep === index} unmountOnExit>
                                        <StandardStepSettings
                                            step={step}
                                            index={index}
                                            onChange={(changed) =>
                                                setSteps(steps.map((s, i) => (i === index ? changed : s)))
                                            }
                                        />
                                    </Collapse>
                                </Stack>
                            ))}
                            <Button
                                size="small"
                                variant="outlined"
                                onClick={() => setPicking(true)}
                                sx={{ alignSelf: 'flex-start' }}
                            >
                                Add step
                            </Button>
                            <Typography variant="caption" color="text.secondary">
                                A new step starts with its App's default settings; open Settings to change them. A saved
                                step keeps its App, inputs and outputs: to change those, add a new step and remove the
                                old one (its results stay).
                            </Typography>
                        </Stack>
                        {error ? (
                            <Alert severity="error">
                                {error.response?.data?.message ?? 'Could not save the pipeline'}
                            </Alert>
                        ) : null}
                    </Stack>
                }
                actions={
                    <>
                        <Button onClick={onClose}>Cancel</Button>
                        <Button
                            variant="contained"
                            onClick={save}
                            disabled={!name.trim() || !steps.length}
                            loading={saving}
                        >
                            {pipeline ? 'Save' : 'Create and start'}
                        </Button>
                    </>
                }
            />
            <Dialog open={picking} onClose={() => setPicking(false)} fullScreen>
                <AddRuleModalSelectApp
                    userId={auth.payload.sub?.toString()}
                    onClose={() => setPicking(false)}
                    onNext={(app) => {
                        setSteps([...steps, stepFromApp(app)]);
                        setPicking(false);
                    }}
                />
            </Dialog>
        </>
    );
}

export default StandardPipelineDialog;
