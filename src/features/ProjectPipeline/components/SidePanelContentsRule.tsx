import DisplayTaskConfigs from '@/components/DisplayTaskConfigs';
import { appQueries } from '@/hooks/appQueries';
import { ruleQueries } from '@/hooks/ruleQueries';
import { getId } from '@/utils/common';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Chip,
    IconButton,
    Skeleton,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, XIcon } from 'lucide-react';
import usePipelineSidePanelState from '../hooks/usePipelineSidePanelState';
import SidePanelContentsRuleActions from './SidePanelContentsRuleActions';
import SidePanelContentsRuleInputsOutputs from './SidePanelContentsRuleInputsOutputs';
import SidePanelContentsRuleSummary from './SidePanelContentsRuleSummary';

function SidePanelContentsRule({ ruleId }: { ruleId: string }) {
    const { close } = usePipelineSidePanelState();
    const { data: rule, isLoading: ruleIsLoading, isError: ruleIsError } = useQuery(ruleQueries.detail(ruleId));
    const {
        data: app,
        isLoading: appIsLoading,
        isError: appIsError,
    } = useQuery(appQueries.detail(getId(rule?.app) || ''));

    if (ruleIsLoading || appIsLoading) {
        return <Skeleton width="100%" height="100%" sx={{ transform: 'none', transformOrigin: '0 0' }} />;
    }

    if (ruleIsError || appIsError) {
        return <Typography color="error">There was an error loading the rule</Typography>;
    }

    return (
        <Box
            sx={{
                height: '100%',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'auto',
                padding: '1rem 2rem',
                boxSizing: 'border-box',
            }}
        >
            <Box display="flex" justifyContent="space-between">
                <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Typography variant="h6" sx={{ whiteSpace: 'break-spaces' }}>
                            <span style={{ marginRight: '0.5rem' }}>RULE: {app?.name || ''}</span>
                            {app?.github && (
                                <Chip
                                    size="small"
                                    sx={{ margin: '0 4px', borderRadius: '4px' }}
                                    label={app?.github}
                                ></Chip>
                            )}
                            {app?.github_branch && (
                                <Chip
                                    size="small"
                                    sx={{ margin: '0 4px', borderRadius: '4px' }}
                                    label={app?.github_branch}
                                />
                            )}
                        </Typography>
                        <IconButton onClick={close} size="small" color="error">
                            <XIcon />
                        </IconButton>
                    </Box>
                    <Typography variant="body2" sx={{ fontSize: '12px', margin: '0.5rem 0' }}>
                        {app?.desc_override || app?.desc || 'No description'}
                    </Typography>
                </Box>
            </Box>
            <SidePanelContentsRuleActions rule={rule} />
            <Box sx={{ marginTop: '0.5rem' }}>
                <Accordion
                    disableGutters
                    sx={{
                        minHeight: '0',
                        borderBottom: 'none',
                    }}
                    elevation={2}
                    // variant="outlined"
                >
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
                <Accordion
                    disableGutters
                    sx={{
                        minHeight: '0',
                    }}
                    elevation={2}
                    // variant="outlined"
                >
                    <AccordionSummary
                        sx={{ minHeight: '0px' }}
                        slotProps={{ content: { sx: { marginY: '8px' } } }}
                        expandIcon={<ChevronDown />}
                    >
                        <Typography variant="body2">Configs</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <DisplayTaskConfigs originalAppConfig={app?.config} newRuleOrTaskConfig={rule?.config} />
                    </AccordionDetails>
                </Accordion>
            </Box>
            <SidePanelContentsRuleSummary ruleId={ruleId} />
        </Box>
    );
}

export default SidePanelContentsRule;
