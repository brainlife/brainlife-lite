import DisplayTaskConfigs from '@/components/DisplayTaskConfigs';
import ExpandableText from '@/components/ExpandableText';
import { appQueries } from '@/hooks/appQueries';
import { ruleQueries } from '@/hooks/ruleQueries';
import { getId } from '@/utils/common';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Chip,
    Dialog,
    DialogContent,
    DialogTitle,
    IconButton,
    Skeleton,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, XIcon } from 'lucide-react';
import SidePanelContentsRuleActions from './SidePanelContentsRuleActions';
import SidePanelContentsRuleInputsOutputs from './SidePanelContentsRuleInputsOutputs';
import SidePanelContentsRuleSummary from './SidePanelContentsRuleSummary';

function RuleInspectModal({
    ruleId,
    isOpen,
    onClose,
}: {
    ruleId: string | undefined;
    isOpen: boolean;
    onClose: () => void;
}) {
    const { data: rule, isLoading: ruleIsLoading, isError: ruleIsError } = useQuery(ruleQueries.detail(ruleId));
    const {
        data: app,
        isLoading: appIsLoading,
        isError: appIsError,
    } = useQuery(appQueries.detail(getId(rule?.app) || ''));

    return (
        <Dialog open={isOpen} onClose={onClose} fullWidth maxWidth="md" scroll="paper">
            <DialogTitle sx={{ pr: 6 }}>
                {ruleIsLoading || appIsLoading ? (
                    <Skeleton width="60%" />
                ) : (
                    <Box>
                        <Typography variant="h6" sx={{ whiteSpace: 'break-spaces' }}>
                            <span style={{ marginRight: '0.5rem' }}>Automation: {app?.name || ''}</span>
                            {app?.github && (
                                <Chip size="small" sx={{ margin: '0 4px', borderRadius: '4px' }} label={app?.github} />
                            )}
                            {app?.github_branch && (
                                <Chip
                                    size="small"
                                    sx={{ margin: '0 4px', borderRadius: '4px' }}
                                    label={app?.github_branch}
                                />
                            )}
                        </Typography>
                        <ExpandableText variant="body2" sx={{ margin: '0.5rem 0 0' }}>
                            {app?.desc_override || app?.desc || 'No description'}
                        </ExpandableText>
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
                {ruleIsLoading || appIsLoading ? (
                    <Skeleton width="100%" height={320} sx={{ transform: 'none' }} />
                ) : ruleIsError || appIsError ? (
                    <Typography color="error">There was an error loading the automation</Typography>
                ) : (
                    <Box>
                        <SidePanelContentsRuleActions rule={rule} />
                        <Box sx={{ marginTop: '0.5rem' }}>
                            <Accordion disableGutters sx={{ minHeight: '0', borderBottom: 'none' }} elevation={2}>
                                <AccordionSummary
                                    sx={{ minHeight: '0px' }}
                                    slotProps={{ content: { sx: { marginY: '8px' } } }}
                                    expandIcon={<ChevronDown />}
                                >
                                    <Typography variant="body2">Inputs & Outputs</Typography>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <SidePanelContentsRuleInputsOutputs rule={rule} app={app ?? undefined} />
                                </AccordionDetails>
                            </Accordion>
                            <Accordion disableGutters sx={{ minHeight: '0' }} elevation={2}>
                                <AccordionSummary
                                    sx={{ minHeight: '0px' }}
                                    slotProps={{ content: { sx: { marginY: '8px' } } }}
                                    expandIcon={<ChevronDown />}
                                >
                                    <Typography variant="body2">Configs</Typography>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <DisplayTaskConfigs
                                        originalAppConfig={app?.config}
                                        newRuleOrTaskConfig={rule?.config}
                                    />
                                </AccordionDetails>
                            </Accordion>
                        </Box>
                        <SidePanelContentsRuleSummary ruleId={ruleId} />
                    </Box>
                )}
            </DialogContent>
        </Dialog>
    );
}

export default RuleInspectModal;
