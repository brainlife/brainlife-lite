import DatatypeNext from '@/components/DatatypeNext';
import { EditFormCheckboxField, EditFormField } from '@/components/EditForm/EditFormField';
import SelectProjectAnnotationsAutocomplete from '@/components/SelectProjectAnnotationsAutocomplete';
import { IApp, IDataType } from '@/models/App.model';
import { Box, Divider, Paper, Stack, TextField, Typography } from '@mui/material';
import { FormikHelpers } from 'formik';
import { useParams } from 'react-router-dom';
import { IRuleModalConfigureState, IRuleOutputControl } from './AddRuleModal.types';

function AddRuleModalConfigureOutput({
    output,
    value,
    index,
    setFieldValue,
}: {
    output: IApp['outputs'][0];
    value: IRuleOutputControl;
    index: number;
    setFieldValue: FormikHelpers<IRuleModalConfigureState>['setFieldValue'];
}) {
    const datatype = output.datatype as IDataType;
    const { projectId } = useParams<{ projectId: string }>();

    const updateValue = (nextValue: IRuleOutputControl) => {
        if (!output.id) return;
        setFieldValue(`ruleOutputSettings.${index}.value`, nextValue);
    };

    return (
        <Paper variant="outlined" elevation={0} sx={{ p: 3, mb: 4 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ display: 'flex', gap: 1, minWidth: 0, width: '100%', alignItems: 'flex-start' }}>
                    <Typography
                        fontWeight={600}
                        sx={{
                            flexShrink: 0,
                            maxWidth: { xs: '45%', sm: 240 },
                            mt: '4px',
                            wordBreak: 'break-word',
                            color: value.includeOutput ? 'primary.main' : 'text.secondary',
                        }}
                    >
                        {output.id || 'No id specified'}
                    </Typography>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                        <DatatypeNext
                            name={datatype.name || ''}
                            useShortName
                            size="lg"
                            optional={output.optional}
                            ignored={!value.includeOutput}
                            datatypeTags={output.datatype_tags ?? []}
                            datatypeTagsPassInputId={output.datatype_tags_pass ?? ''}
                            annotations={value.outputTagsToAdd}
                            onDeleteAnnotation={(tag) => {
                                updateValue({
                                    ...value,
                                    outputTagsToAdd: value.outputTagsToAdd.filter((t) => t !== tag),
                                });
                            }}
                        />
                    </Box>
                </Box>
                {output.desc && (
                    <Box>
                        <Typography variant="body2">{output.desc}</Typography>
                    </Box>
                )}
            </Box>

            <Divider sx={{ my: 1 }} />

            <EditFormCheckboxField
                label="Archive this output"
                description="Submit the app if this output data does not already exist for the subject/session."
                checked={value.includeOutput}
                onChange={(checked) => {
                    updateValue({
                        ...value,
                        includeOutput: checked,
                    });
                }}
            />

            {value.includeOutput && (
                <Stack spacing={0} sx={{ maxWidth: { xs: '100%', md: 640 } }}>
                    <EditFormField
                        label="Annotations"
                        helperText="Annotations added to archived datasets produced by this output."
                        dense
                    >
                        <SelectProjectAnnotationsAutocomplete
                            projectId={projectId}
                            placeholder="Add annotation"
                            annotations={value.outputTagsToAdd}
                            onChange={(annotations) => {
                                updateValue({
                                    ...value,
                                    outputTagsToAdd: annotations,
                                });
                            }}
                        />
                    </EditFormField>

                    <EditFormField
                        label="Description"
                        helperText="Optional description stored on archived datasets from this output."
                        dense
                    >
                        <TextField
                            fullWidth
                            size="small"
                            multiline
                            minRows={2}
                            placeholder="optional description..."
                            value={value.description}
                            onChange={(event) => {
                                updateValue({
                                    ...value,
                                    description: event.target.value,
                                });
                            }}
                        />
                    </EditFormField>
                </Stack>
            )}
        </Paper>
    );
}

function AddRuleModalConfigureOutputs({
    values,
    setFieldValue,
}: {
    values: IRuleModalConfigureState;
    setFieldValue: FormikHelpers<IRuleModalConfigureState>['setFieldValue'];
}) {
    return (
        <Stack spacing={5} sx={{ px: 2 }}>
            <Box>
                <Typography variant="body1" color="primary" sx={{ fontWeight: 600 }}>
                    Configure outputs
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Choose which outputs to archive and optionally add annotations or a description to the archived
                    datasets.
                </Typography>
                <Divider sx={{ mb: 2 }} />
                {values.ruleOutputSettings.length === 0 ? (
                    <Typography color="warning.main" variant="body2">
                        This app has no outputs
                    </Typography>
                ) : (
                    values.ruleOutputSettings.map(({ output, value }, index) => (
                        <AddRuleModalConfigureOutput
                            key={output.id}
                            output={output}
                            value={value}
                            index={index}
                            setFieldValue={setFieldValue}
                        />
                    ))
                )}
            </Box>
        </Stack>
    );
}

export default AddRuleModalConfigureOutputs;
