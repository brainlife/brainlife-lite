import DisplayTaskConfigs from '@/domains/taskRun/DisplayTaskConfigs';
import Datatype from '@/domains/datatype/Datatype';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { IAppWithInputOutputDatatypes } from '@/domains/app/App.model';
import { IRuleWithPopulatedAppAndInputOutputDatatypes } from '@/domains/rule/Rule.model';
import RuleMatchFilters from '@/features/ProjectProcessingPipeline/RuleDetails/RuleMatchFilters';
import useUpdateRuleById from '@/domains/rule/useUpdateRuleById';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    CircularProgress,
    FormControlLabel,
    Link,
    Paper,
    Stack,
    Switch,
    Typography,
} from '@mui/material';
import { ChevronDown } from 'lucide-react';
import { useSnackbar } from 'notistack';

function RuleInputsOutputs({
    rule,
    app,
}: {
    rule: IRuleWithPopulatedAppAndInputOutputDatatypes | undefined;
    app: IAppWithInputOutputDatatypes | undefined | null;
}) {
    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'auto auto', gap: 4 }}>
            <Box>
                <Typography variant="caption">Inputs</Typography>
                <Box>
                    {(app?.inputs ?? []).length === 0 && (
                        <Typography variant="body2" color="warning">
                            No inputs
                        </Typography>
                    )}
                    {(app?.inputs ?? [])
                        .sort((a, b) => {
                            const datatypeA = a.datatype?.name?.localeCompare(b.datatype?.name || '') || 0;
                            return datatypeA === 0 ? a.id?.localeCompare(b.id || '') || 0 : datatypeA;
                        })
                        .filter((input) => {
                            const isSkipped = !!rule && rule?.input_selection?.[input?.id || ''] === 'ignore';
                            return !isSkipped;
                        })
                        .map((input) => {
                            const inputAnnotations = rule?.input_tags?.[input?.id || ''] || [];
                            const extraDatatypeTags = rule?.extra_datatype_tags?.[input?.id || ''] || [];
                            return (
                                <Box key={input.id} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Typography variant="caption">{input.id}</Typography>
                                    <Datatype
                                        size="sm"
                                        datatypeTags={[...(input.datatype_tags ?? []), ...extraDatatypeTags]}
                                        name={(input.datatype as IDataType)?.name || ''}
                                        useShortName
                                        annotations={inputAnnotations}
                                    />
                                </Box>
                            );
                        })}
                </Box>
            </Box>
            <Box>
                <Typography variant="caption">Outputs</Typography>
                <Box>
                    {(app?.outputs ?? []).length === 0 && (
                        <Typography variant="body2" color="warning">
                            No outputs
                        </Typography>
                    )}
                </Box>
                {app?.outputs
                    .sort((a, b) => {
                        const datatypeA = a.datatype?.name?.localeCompare(b.datatype?.name || '') || 0;
                        return datatypeA === 0 ? a.id?.localeCompare(b.id || '') || 0 : datatypeA;
                    })
                    .filter((output) => {
                        const isSkipped = !!rule && !rule?.archive?.[output?.id || '']?.do;
                        return !isSkipped;
                    })
                    .map((output) => {
                        const outputTags = rule?.output_tags?.[output?.id || ''] || [];

                        return (
                            <Box key={output.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <Typography variant="caption">{output.id}</Typography>
                                <Datatype
                                    size="sm"
                                    datatypeTags={output.datatype_tags || []}
                                    datatypeTagsPassInputId={output.datatype_tags_pass || undefined}
                                    name={(output.datatype as IDataType)?.name || ''}
                                    useShortName
                                    annotations={outputTags}
                                />
                            </Box>
                        );
                    })}
            </Box>
        </Box>
    );
}

function PipelineAppNodeModalAutomation({
    rule,
    app,
    onSelect,
}: {
    rule: IRuleWithPopulatedAppAndInputOutputDatatypes;
    app: IAppWithInputOutputDatatypes | undefined | null;
    onSelect: () => void;
}) {
    const { mutate: updateRule, isPending: updateRuleIsPending } = useUpdateRuleById();
    const { enqueueSnackbar } = useSnackbar();

    const handleActiveToggle = (isActive: boolean) => {
        if (!rule._id) return;
        updateRule(
            {
                rule: {
                    _id: rule._id,
                    active: isActive,
                },
                projectId: rule.project as string,
            },
            {
                onSuccess: () => {
                    enqueueSnackbar({
                        variant: 'success',
                        message: 'Automation updated',
                    });
                },
                onError: () => {
                    enqueueSnackbar({
                        variant: 'error',
                        message: 'There was an error',
                    });
                },
            }
        );
    };

    return (
        <Paper variant="outlined" sx={{ p: 2 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} mb={1.5}>
                <Link
                    component="button"
                    type="button"
                    color="blue.700"
                    underline="always"
                    variant="h6"
                    onClick={onSelect}
                    sx={{
                        textAlign: 'left',
                        cursor: 'pointer',
                        '&:hover': { color: 'blue.800' },
                    }}
                >
                    {rule.name || 'Untitled automation'}
                </Link>
                {updateRuleIsPending ? (
                    <CircularProgress size={20} />
                ) : (
                    <FormControlLabel
                        control={
                            <Switch
                                size="small"
                                color="info"
                                checked={!!rule.active}
                                onChange={(event) => handleActiveToggle(event.target.checked)}
                            />
                        }
                        label={rule.active ? 'Active' : 'Inactive'}
                        slotProps={{ typography: { variant: 'body2' } }}
                        sx={{ mr: 0 }}
                    />
                )}
            </Stack>
            <RuleInputsOutputs rule={rule} app={app} />
            <RuleMatchFilters rule={rule} app={app} />
            <Box sx={{ mt: 1.5 }}>
                <Accordion disableGutters elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
                    <AccordionSummary
                        expandIcon={<ChevronDown size={16} />}
                        sx={{ minHeight: 0 }}
                        slotProps={{ content: { sx: { my: 1 } } }}
                    >
                        <Typography variant="body2">Configs</Typography>
                    </AccordionSummary>
                    <AccordionDetails sx={{ pt: 0 }}>
                        <DisplayTaskConfigs originalAppConfig={app?.config} newRuleOrTaskConfig={rule.config} />
                    </AccordionDetails>
                </Accordion>
            </Box>
        </Paper>
    );
}

export default PipelineAppNodeModalAutomation;
