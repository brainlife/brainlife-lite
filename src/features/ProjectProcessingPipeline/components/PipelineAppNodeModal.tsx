import DisplayTaskConfigs from '@/components/DisplayTaskConfigs';
import ExpandableText from '@/components/ExpandableText';
import AvatarBrainlife from '@/components/Avatar/AvatarBrainlife';
import { type PipelineModalView } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext';
import { useProjectProcessingNavigation } from '@/features/ProjectProcessing/contexts/useProjectProcessingNavigation';
import { PIPELINE_APP_NODE_TYPE } from '@/features/ProjectProcessingPipeline/hooks/usePipelineGraph.defs';
import type { IPipelineAppNodeData } from '@/features/ProjectProcessingPipeline/pipeline.types';
import { appQueries } from '@/hooks/appQueries';
import { ruleQueries } from '@/hooks/ruleQueries';
import useUpdateRuleById from '@/hooks/useUpdateRuleById';
import { IAppWithInputOutputDatatypes } from '@/models/App.model';
import { IRuleWithPopulatedAppAndInputOutputDatatypes } from '@/models/Pipeline.model';
import { getId } from '@/utils/common';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Chip,
    CircularProgress,
    Dialog,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    IconButton,
    Link,
    Paper,
    Skeleton,
    Stack,
    Switch,
    Typography,
} from '@mui/material';
import { useQueries, useQuery } from '@tanstack/react-query';
import { ChevronDown, XIcon } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useMemo } from 'react';
import type { Node } from 'reactflow';
import PipelineAppNodeModalSummary from './PipelineAppNodeModalSummary';
import PipelineModalRuleEdit from './PipelineModalRuleEdit';
import RuleInputsOutputs from './RuleInputsOutputs';

function RuleMatchFilters({
    rule,
    app,
}: {
    rule: IRuleWithPopulatedAppAndInputOutputDatatypes;
    app: IAppWithInputOutputDatatypes | undefined | null;
}) {
    const perInputMatches = (app?.inputs ?? []).flatMap((input) => {
        const inputId = input.id || '';
        const subject = rule.input_subject?.[inputId];
        const session = rule.input_session?.[inputId];
        if (!subject && !session) return [];
        return [{ inputId, subject, session }];
    });

    const hasGlobalSubject = !!rule.subject_match;
    const hasGlobalSession = !!rule.session_match;
    if (!hasGlobalSubject && !hasGlobalSession && perInputMatches.length === 0) return null;

    const denseChipSx = {
        height: 18,
        '& .MuiChip-label': { px: 0.75, typography: 'caption', lineHeight: 1 },
    };

    return (
        <Stack spacing={0.75} sx={{ mt: 1.5 }}>
            {(hasGlobalSubject || hasGlobalSession) && (
                <Stack direction="row" flexWrap="wrap" gap={0.75} alignItems="center">
                    <Typography variant="caption" color="text.secondary" sx={{ mr: 0.5 }}>
                        Global filter
                    </Typography>
                    {hasGlobalSubject && (
                        <Chip
                            size="small"
                            variant="outlined"
                            label={`subject: ${rule.subject_match}`}
                            sx={denseChipSx}
                        />
                    )}
                    {hasGlobalSession && (
                        <Chip
                            size="small"
                            variant="outlined"
                            label={`session: ${rule.session_match}`}
                            sx={denseChipSx}
                        />
                    )}
                </Stack>
            )}
            {perInputMatches.map(({ inputId, subject, session }) => (
                <Stack key={inputId} direction="row" flexWrap="wrap" gap={0.75} alignItems="center">
                    <Typography variant="caption" color="text.secondary" sx={{ mr: 0.5 }}>
                        {inputId} filter
                    </Typography>
                    {subject && <Chip size="small" variant="outlined" label={`subject: ${subject}`} sx={denseChipSx} />}
                    {session && <Chip size="small" variant="outlined" label={`session: ${session}`} sx={denseChipSx} />}
                </Stack>
            ))}
        </Stack>
    );
}

function AutomationListItem({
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

    const updateIsActive = (isActive: boolean) => {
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
                                onChange={(event) => updateIsActive(event.target.checked)}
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

function PipelineAppNodeModal({ isOpen, onClose, nodes }: { isOpen: boolean; onClose: () => void; nodes: Node[] }) {
    const { openPipelineModal, setPipelineModalView, pipelineModal } = useProjectProcessingNavigation();
    const modalView: PipelineModalView = pipelineModal?.view ?? 'list';
    const selectedRuleId = pipelineModal?.ruleId;

    const appNodeData = useMemo(() => {
        if (!pipelineModal) return null;
        const match = nodes.find((node) => {
            if (node.type !== PIPELINE_APP_NODE_TYPE) return false;
            return (node.data as IPipelineAppNodeData).ruleIds.includes(pipelineModal.ruleId);
        });
        return match ? (match.data as IPipelineAppNodeData) : null;
    }, [nodes, pipelineModal]);

    const ruleIds = useMemo(() => {
        if (appNodeData?.ruleIds?.length) return appNodeData.ruleIds;
        return selectedRuleId ? [selectedRuleId] : [];
    }, [appNodeData?.ruleIds, selectedRuleId]);

    const ruleResults = useQueries({
        queries: ruleIds.map((id) => ({
            ...ruleQueries.detail(id),
            enabled: isOpen && !!id,
        })),
    });
    const rules = ruleResults
        .map((result) => result.data)
        .filter((loadedRule): loadedRule is IRuleWithPopulatedAppAndInputOutputDatatypes => !!loadedRule);
    const rulesLoading = ruleResults.some((result) => result.isLoading);
    const rulesError = ruleResults.some((result) => result.isError);

    const appIdFromNode = appNodeData?.appId;
    const appIdFromRule = getId(rules[0]?.app) || '';
    const appId = appIdFromNode || appIdFromRule;

    const {
        data: app,
        isLoading: appIsLoading,
        isError: appIsError,
    } = useQuery({
        ...appQueries.detail(appId),
        enabled: isOpen && !!appId,
    });

    const selectedRule = rules.find((rule) => rule?._id === selectedRuleId);
    const isLoading = rulesLoading || appIsLoading;
    const isError = rulesError || appIsError;

    return (
        <Dialog open={isOpen} onClose={onClose} fullWidth maxWidth="md" scroll="paper">
            <DialogTitle sx={{ pr: 6 }}>
                {isLoading ? (
                    <Skeleton width="60%" />
                ) : (
                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <AvatarBrainlife {...app} avatarProps={{ sx: { width: 64, height: 64 } }} />
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                            <Typography variant="h6" sx={{ whiteSpace: 'break-spaces' }}>
                                <span style={{ marginRight: '0.5rem' }}>{app?.name || 'App'}</span>
                                {app?.github && (
                                    <Chip
                                        size="small"
                                        sx={{ margin: '0 4px', borderRadius: '4px' }}
                                        label={app.github}
                                    />
                                )}
                                {app?.github_branch && (
                                    <Chip
                                        size="small"
                                        sx={{ margin: '0 4px', borderRadius: '4px' }}
                                        label={app.github_branch}
                                    />
                                )}
                            </Typography>
                            <Box>
                                {modalView === 'list' ? (
                                    <ExpandableText
                                        variant="body2"
                                        sx={{ margin: '0.5rem 0 0', color: 'text.secondary' }}
                                    >
                                        {app?.desc_override || app?.desc || 'No description'}
                                    </ExpandableText>
                                ) : modalView === 'summary' ? (
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                        {selectedRule?.name || 'Untitled Automation'}
                                    </Typography>
                                ) : modalView === 'edit' ? (
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                        Editing: {selectedRule?.name || 'Untitled automation'}
                                    </Typography>
                                ) : null}
                            </Box>
                        </Box>
                    </Box>
                )}
                <IconButton
                    // mouseDown so the dialog unmounts before click can land on a
                    // flowchart node underneath and re-select via onNodeClick
                    onMouseDown={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        onClose();
                    }}
                    size="small"
                    color="error"
                    sx={{ position: 'absolute', right: 12, top: 12 }}
                >
                    <XIcon />
                </IconButton>
            </DialogTitle>
            <DialogContent dividers>
                {isLoading ? (
                    <Skeleton width="100%" height={320} sx={{ transform: 'none' }} />
                ) : isError ? (
                    <Typography color="error">There was an error loading the automation</Typography>
                ) : modalView === 'summary' ? (
                    <PipelineAppNodeModalSummary
                        ruleId={selectedRuleId}
                        onBack={() => setPipelineModalView('list')}
                        onEdit={() => setPipelineModalView('edit')}
                    />
                ) : modalView === 'edit' && selectedRule && app ? (
                    <PipelineModalRuleEdit
                        rule={selectedRule}
                        app={app}
                        onBack={() => setPipelineModalView('summary')}
                    />
                ) : modalView === 'edit' ? (
                    <Typography color="error">Unable to load automation for editing</Typography>
                ) : (
                    <Stack spacing={2}>
                        <Typography variant="subtitle2">Automations ({rules.length})</Typography>
                        <Stack spacing={1.5}>
                            {rules.map((rule) => (
                                <AutomationListItem
                                    key={rule._id}
                                    rule={rule}
                                    app={app}
                                    onSelect={() => {
                                        if (!rule._id) return;
                                        openPipelineModal(rule._id, 'summary');
                                    }}
                                />
                            ))}
                        </Stack>
                    </Stack>
                )}
            </DialogContent>
        </Dialog>
    );
}

export default PipelineAppNodeModal;
