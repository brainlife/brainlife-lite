import { useState } from 'react';
import { Alert, Button, Dialog, IconButton, Stack, TextField, Typography } from '@mui/material';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import { useSnackbar } from 'notistack';
import BaseModal from '@/ui/Layout/BaseModal';
import type { IStandardPipeline, IStandardStep } from '@/domains/pipeline/standardPipelineQueries';
import { useStandardPipelineMutations } from '@/domains/pipeline/useStandardPipelineMutations';
import { useAuth } from '@/app/AuthContext';
import AddRuleModalSelectApp from '@/composites/AppsPicker/AddRuleModalSelectApp';
import { stepFromApp } from '../OrganizationPipelines.helpers';

/** Create or change a standard pipeline: a name and its steps, each an App with its default settings. */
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
    const saving = create.isPending || update.isPending;
    const error = (create.error ?? update.error) as { response?: { data?: { message?: string } } } | null;

    const save = () => {
        const input = { name: name.trim(), description, rules: steps };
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
                        <Stack spacing={1}>
                            <Typography variant="subtitle2">Steps</Typography>
                            {steps.length === 0 ? (
                                <Typography variant="body2" color="text.secondary">
                                    Add the Apps to run, for example QC first, then preprocessing.
                                </Typography>
                            ) : null}
                            {steps.map((step, index) => (
                                <Stack
                                    key={step.step ?? `new-${index}`}
                                    direction="row"
                                    spacing={1}
                                    alignItems="center"
                                >
                                    <TextField
                                        size="small"
                                        label={`Step ${index + 1}`}
                                        value={step.name ?? ''}
                                        onChange={(e) =>
                                            setSteps(
                                                steps.map((s, i) => (i === index ? { ...s, name: e.target.value } : s))
                                            )
                                        }
                                        sx={{ flex: 1 }}
                                    />
                                    <IconButton
                                        aria-label={`Remove step ${index + 1}`}
                                        onClick={() => setSteps(steps.filter((_, i) => i !== index))}
                                    >
                                        <DeleteOutline fontSize="small" />
                                    </IconButton>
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
                                A step uses its App's default settings. A saved step keeps its App, inputs and outputs:
                                to change those, add a new step and remove the old one (its results stay).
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
