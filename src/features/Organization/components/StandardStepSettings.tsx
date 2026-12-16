import { Alert, Box, Checkbox, CircularProgress, FormControlLabel, Stack, TextField, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { appQueries } from '@/domains/app/appQueries';
import ModalFormControlComponent from '@/domains/app/ModalFormControlComponent';
import SelectGithubBranch from '@/domains/app/SelectGithubBranch';
import type { IStandardStep } from '@/domains/pipeline/standardPipelineQueries';
import {
    parseTagList,
    stepConfigList,
    stepIoLocked,
    withStepConfig,
    withStepIo,
    type StepIoField,
} from '../OrganizationPipelines.helpers';

const label = (io: { id?: string; datatype?: unknown }) => {
    const datatype = io.datatype as { name?: string } | string | undefined;
    const name = typeof datatype === 'object' ? datatype?.name : undefined;
    return name ? `${io.id} (${name})` : io.id ?? '';
};

/**
 * One standard pipeline step's settings: the fields warehouse accepts for a step (api/controllers/pipeline.js
 * STEP_FIELDS) besides its name. Branch and App settings can always change; inputs and outputs only until the
 * step is saved, after which warehouse locks them.
 */
function StandardStepSettings({
    step,
    index,
    onChange,
}: {
    step: IStandardStep;
    index: number;
    onChange: (step: IStandardStep) => void;
}) {
    const { data: app, isLoading, isError } = useQuery(appQueries.detail(step.app));
    const locked = stepIoLocked(step);

    if (isLoading) return <CircularProgress size={20} aria-label={`Loading step ${index + 1} settings`} />;
    if (isError || !app) return <Alert severity="warning">Could not load this step's App to show its settings.</Alert>;

    const io = (field: StepIoField, id: string) => (step[field] as Record<string, unknown> | undefined)?.[id];
    const tagText = (field: StepIoField, id: string) => ((io(field, id) as string[] | undefined) ?? []).join(', ');
    const tagField = (field: StepIoField, id: string, fieldLabel: string) => (
        <TextField
            // re-mount when the stored value changes from outside, keep typing smooth otherwise
            key={`${field}-${id}-${tagText(field, id)}`}
            size="small"
            label={fieldLabel}
            defaultValue={tagText(field, id)}
            disabled={locked}
            helperText="Comma-separated; ! in front excludes a tag"
            onBlur={(e) => onChange(withStepIo(step, field, id, parseTagList(e.target.value)))}
        />
    );
    const textField = (field: 'input_subject' | 'input_session', id: string, fieldLabel: string) => (
        <TextField
            size="small"
            label={fieldLabel}
            value={(io(field, id) as string | undefined) ?? ''}
            disabled={locked}
            onChange={(e) => onChange(withStepIo(step, field, id, e.target.value))}
        />
    );

    return (
        <Stack spacing={2} sx={{ pl: 1, borderLeft: 2, borderColor: 'divider' }}>
            <Box>
                <Typography variant="caption" color="text.secondary">
                    Branch
                </Typography>
                <SelectGithubBranch
                    appRepo={app.github ?? ''}
                    selectedGithubBranch={step.branch ?? ''}
                    onSelectGithubBranch={(branch) => onChange({ ...step, branch })}
                />
            </Box>
            {stepConfigList(app, step).map((config) => (
                <ModalFormControlComponent
                    key={config.configKey}
                    config={config}
                    selectedApp={app}
                    onUpdateAppConfig={(key, value) => onChange(withStepConfig(step, key, value, config.config.type))}
                />
            ))}
            {locked ? (
                <Typography variant="caption" color="text.secondary">
                    Inputs and outputs of a saved step cannot change: add a new step and remove this one instead (its
                    results stay).
                </Typography>
            ) : null}
            {app.inputs.map((input) =>
                input.id ? (
                    <Stack key={`in-${input.id}`} spacing={1}>
                        <Typography variant="subtitle2">Input {label(input)}</Typography>
                        {tagField('input_tags', input.id, 'Object tags')}
                        {tagField('extra_datatype_tags', input.id, 'Extra datatype tags')}
                        {input.multi ? (
                            <TextField
                                size="small"
                                type="number"
                                label="How many objects"
                                value={(io('input_multicount', input.id) as number | undefined) ?? ''}
                                disabled={locked}
                                slotProps={{ htmlInput: { min: 1 } }}
                                onChange={(e) =>
                                    onChange(
                                        withStepIo(
                                            step,
                                            'input_multicount',
                                            input.id!,
                                            e.target.value === '' ? undefined : Number(e.target.value)
                                        )
                                    )
                                }
                            />
                        ) : null}
                        {textField('input_subject', input.id, 'Take from subject (optional)')}
                        {textField('input_session', input.id, 'Take from session (optional)')}
                    </Stack>
                ) : null
            )}
            {app.outputs.map((output) =>
                output.id ? (
                    <Stack key={`out-${output.id}`} spacing={1}>
                        <Typography variant="subtitle2">Output {label(output)}</Typography>
                        {tagField('output_tags', output.id, 'Output tags')}
                        <FormControlLabel
                            label="Archive this output"
                            control={
                                <Checkbox
                                    size="small"
                                    disabled={locked}
                                    checked={!!step.archive?.[output.id]?.do}
                                    onChange={(e) =>
                                        onChange(
                                            withStepIo(step, 'archive', output.id!, {
                                                ...step.archive?.[output.id!],
                                                do: e.target.checked,
                                            })
                                        )
                                    }
                                />
                            }
                        />
                    </Stack>
                ) : null
            )}
        </Stack>
    );
}

export default StandardStepSettings;
