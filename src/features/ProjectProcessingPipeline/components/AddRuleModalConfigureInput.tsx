import { useAuth } from '@/app/AuthContext';
import DatatypeNext, { NAME_STYLES } from '@/domains/datatype/DatatypeNext';
import { EditFormCheckboxField, EditFormField } from '@/ui/Layout/EditFormField';
import SelectUserProject from '@/domains/project/SelectUserProject';
import ResolveAmbiguousCasesInputAnnotationFilter from '@/domains/dataset/ResolveAmbiguousCasesInputAnnotationFilter';
import ResolveAmbiguousCasesInputDatatypeTagFilter from '@/domains/dataset/ResolveAmbiguousCasesInputDatatypeTagFilter';
import { datasetQueries } from '@/domains/dataset/datasetQueries';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { IRuleInputControl } from '@/domains/rule/Rule.model';
import { IApp } from '@/domains/app/App.model';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Divider,
    Paper,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { FormikHelpers } from 'formik';
import { ChevronDown } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { IRuleModalConfigureState } from './AddRuleModal.types';

function AddRuleModalConfigureInput({
    input,
    value,
    setFieldValue,
    index,
    globalSubjectFilter,
    globalSessionFilter,
}: {
    input: IApp['inputs'][0];
    value: IRuleInputControl;
    index: number;
    globalSubjectFilter: string | undefined;
    globalSessionFilter: string | undefined;
    setFieldValue: FormikHelpers<IRuleModalConfigureState>['setFieldValue'];
}) {
    const { auth } = useAuth();
    const datatype = input.datatype as IDataType;
    const { projectId } = useParams<{ projectId: string }>();
    const datasetsProjectId = value.inputProjectOverride || projectId;
    const { data: projectDatasets } = useQuery(datasetQueries.project.id(datasetsProjectId, undefined));
    const datasets = projectDatasets?.datasets ?? [];

    const matchingCountParams =
        value.includeInput && datasetsProjectId && datatype._id
            ? {
                  projectId: datasetsProjectId,
                  datatypeId: datatype._id,
                  subjectMatch: globalSubjectFilter || undefined,
                  sessionMatch: globalSessionFilter || undefined,
                  inputSubject: value.inputSubject || undefined,
                  inputSession: value.inputSession || undefined,
                  annotationTags: value.filterByTags,
                  datatypeTags: [...(input.datatype_tags ?? []), ...value.filterByExtraDatatypeTags],
              }
            : undefined;

    const { data: matchingDatasetCount, isFetching: isMatchingCountFetching } = useQuery(
        datasetQueries.matchingCount(matchingCountParams)
    );

    const updateValue = (nextValue: IRuleInputControl) => {
        if (!input.id) return;
        void setFieldValue(`ruleInputSettings.${index}.value`, nextValue);
    };

    return (
        <Paper elevation={0} sx={{ px: 2, pt: 1, pb: 2, mb: 4 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ display: 'flex', gap: 1, minWidth: 0, width: '100%', alignItems: 'center' }}>
                    <Typography
                        fontWeight={600}
                        sx={{
                            flexShrink: 0,
                            maxWidth: { xs: '45%', sm: 240 },
                            wordBreak: 'break-word',
                            fontSize: `${NAME_STYLES.lg.fontSize}px`,
                            color: value.includeInput ? 'primary.main' : 'text.secondary',
                        }}
                    >
                        {input.id || 'No id specified'}
                    </Typography>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                        <DatatypeNext
                            name={datatype.name || ''}
                            useShortName
                            size="lg"
                            optional={input.optional}
                            ignored={!value.includeInput}
                            datatypeTags={[...(input.datatype_tags ?? []), ...value.filterByExtraDatatypeTags]}
                            annotations={value.filterByTags}
                            onDeleteDatatypeTag={(tag) => {
                                if (!value.filterByExtraDatatypeTags.includes(tag)) return;
                                updateValue({
                                    ...value,
                                    filterByExtraDatatypeTags: value.filterByExtraDatatypeTags.filter((t) => t !== tag),
                                });
                            }}
                            onDeleteAnnotation={(tag) => {
                                updateValue({
                                    ...value,
                                    filterByTags: value.filterByTags.filter((t) => t !== tag),
                                });
                            }}
                        />
                    </Box>
                    {value.includeInput && (
                        <Typography
                            variant="body2"
                            sx={{
                                flexShrink: 0,
                                mt: '4px',
                                ml: 1,
                                whiteSpace: 'nowrap',
                                opacity: isMatchingCountFetching ? 0.6 : 1,
                            }}
                        >
                            {matchingDatasetCount ?? 0} matching dataset
                            {(matchingDatasetCount ?? 0) === 1 ? '' : 's'}
                        </Typography>
                    )}
                </Box>
                <Box>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        {input.desc}
                    </Typography>
                </Box>
            </Box>

            <Divider sx={{ my: 1 }} />

            <Paper sx={{ backgroundColor: 'background.paper' }} elevation={0}>
                {input.optional && (
                    <EditFormCheckboxField
                        label="Use this input"
                        description="Optional inputs can be excluded from this automation."
                        checked={value.includeInput}
                        onChange={(checked) => {
                            updateValue({
                                ...value,
                                includeInput: checked,
                                filterByExtraDatatypeTags: checked ? value.filterByExtraDatatypeTags : [],
                                filterByTags: checked ? value.filterByTags : [],
                            });
                        }}
                    />
                )}

                {value.includeInput && (
                    <Stack spacing={0}>
                        {input.multi && (
                            <EditFormField
                                label="Expected dataset count"
                                helperText="This input accepts multiple datasets. Enter how many datasets are expected for each subject/session."
                                dense
                            >
                                <TextField
                                    fullWidth
                                    size="medium"
                                    type="number"
                                    placeholder="Number of inputs"
                                    value={value.inputMultiCount || ''}
                                    onChange={(event) => {
                                        const parsed = parseInt(event.target.value, 10);
                                        updateValue({
                                            ...value,
                                            inputMultiCount: Number.isNaN(parsed) ? undefined : parsed,
                                        });
                                    }}
                                />
                            </EditFormField>
                        )}

                        <EditFormField
                            label=""
                            helperText="Use the below filters to select the correct datasets when a subject/session has more than one match"
                            dense
                        >
                            <Box sx={{ display: 'flex', gap: 2, maxWidth: { xs: '100%', md: 800 }, mt: 1 }}>
                                <ResolveAmbiguousCasesInputDatatypeTagFilter
                                    value={value}
                                    onChange={updateValue}
                                    datasets={datasets}
                                />
                                <ResolveAmbiguousCasesInputAnnotationFilter value={value} onChange={updateValue} />
                            </Box>
                        </EditFormField>

                        <Box sx={{ mt: 2 }}>
                            <Accordion variant="paper" disableGutters>
                                <AccordionSummary expandIcon={<ChevronDown size={18} />}>
                                    <Typography variant="body2" sx={{ fontWeight: 'bold', textTransform: 'uppercase' }}>
                                        Advanced
                                    </Typography>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <Box sx={{ display: 'flex', gap: 2, maxWidth: { xs: '100%', md: 350 } }}>
                                        <EditFormField
                                            label="Project override"
                                            helperText="Source datasets from another project instead of the current one."
                                            dense
                                        >
                                            <SelectUserProject
                                                userId={auth.payload.sub?.toString()}
                                                size="small"
                                                value={value.inputProjectOverride}
                                                omitProjectIds={projectId ? [projectId] : undefined}
                                                placeholder="No override"
                                                onChange={(projectIdOverride) => {
                                                    updateValue({
                                                        ...value,
                                                        inputProjectOverride: projectIdOverride,
                                                    });
                                                }}
                                            />
                                        </EditFormField>
                                    </Box>

                                    <Box sx={{ display: 'flex', gap: 2, maxWidth: { xs: '100%', md: 640 } }}>
                                        <Box sx={{ flex: 1, minWidth: 0 }}>
                                            <EditFormField
                                                label="Subject"
                                                helperText="For every subject/session, look for data from this specific subject instead."
                                                dense
                                            >
                                                <TextField
                                                    fullWidth
                                                    size="small"
                                                    placeholder="Exact subject id"
                                                    value={value.inputSubject || ''}
                                                    onChange={(event) => {
                                                        const nextSubject = event.target.value;
                                                        updateValue({
                                                            ...value,
                                                            inputSubject: nextSubject || undefined,
                                                        });
                                                    }}
                                                />
                                            </EditFormField>
                                        </Box>
                                        <Box sx={{ flex: 1, minWidth: 0 }}>
                                            <EditFormField
                                                label="Session"
                                                helperText="For every subject/session, look for data from this specific session instead."
                                                dense
                                            >
                                                <TextField
                                                    fullWidth
                                                    size="small"
                                                    placeholder="Exact session id"
                                                    value={value.inputSession || ''}
                                                    onChange={(event) => {
                                                        const nextSession = event.target.value;
                                                        updateValue({
                                                            ...value,
                                                            inputSession: nextSession || undefined,
                                                        });
                                                    }}
                                                />
                                            </EditFormField>
                                        </Box>
                                    </Box>
                                </AccordionDetails>
                            </Accordion>
                        </Box>
                    </Stack>
                )}
            </Paper>
        </Paper>
    );
}

export default AddRuleModalConfigureInput;
