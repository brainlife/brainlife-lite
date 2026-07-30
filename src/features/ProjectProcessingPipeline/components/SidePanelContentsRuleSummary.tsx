import { getLogStatusGroupsForRuleLog } from '@/components/Flowchart/utils/utils';
import { ProcessesTableLocalStorage } from '@/features/ProjectProcessingProcesses/hooks/useProcessesTableStateLocalStorage.utils';
import { ruleQueries } from '@/hooks/ruleQueries';
import useGetRuleLogByRuleId, { IRuleLogGroup } from '@/hooks/useGetRuleLog';
import { getPastelColorForTaskStatus } from '@/hooks/useTaskStatusColor';
import { IApp } from '@/models/App.model';
import { ETaskStatus } from '@/models/Instance.model';
import {
    Box,
    Button,
    Paper,
    Skeleton,
    Step,
    StepLabel,
    Stepper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableRow,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Cog } from 'lucide-react';
import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import SidePanelContentsRuleSummaryWaitingRow from './SidePanelContentsRuleSummaryWaitingRow';

export type IRuleLogGroupWithId = IRuleLogGroup & { subSesId: string };

function SidePanelContentsRuleSummary({ ruleId }: { ruleId: string | undefined }) {
    const { data: rule, isLoading: ruleIsLoading } = useQuery(ruleQueries.detail(ruleId));
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();
    const { data: ruleLog, isLoading, isError } = useGetRuleLogByRuleId(ruleId);

    const { waitingGroups, completeGroups, ambiguousGroups, processingGroups, failedGroups } = useMemo(() => {
        return getLogStatusGroupsForRuleLog(ruleLog);
    }, [ruleLog]);

    if (!rule) return <Typography color="error">There was an error</Typography>;

    if (isError) {
        return (
            <Typography sx={{ margin: '1rem 0' }} color="error">
                Could not get automation info.
            </Typography>
        );
    }

    if (isLoading || ruleIsLoading) {
        return (
            <Box sx={{ p: 2, marginTop: '1rem' }}>
                {[...Array(4)].map((_, index) => (
                    <Box key={index} display="flex" mb={2}>
                        <Box display="flex" alignItems="center">
                            <Skeleton variant="circular" width={60} height={60} sx={{ mr: 2 }} />
                        </Box>
                        <Box display="flex" flexDirection="column" width="100%">
                            <Skeleton height={30} sx={{ mb: 1, width: '100%' }} />
                            <Skeleton height={20} sx={{ mb: 0.5, width: '100%' }} />
                            <Skeleton height={20} sx={{ width: '80%' }} />
                        </Box>
                    </Box>
                ))}
            </Box>
        );
    }

    if (!rule.active) {
        return (
            <Typography sx={{ margin: '1rem 0' }} color="warning.main">
                This automation is inactive
            </Typography>
        );
    }

    return (
        <Paper
            elevation={2}
            sx={{
                borderRadius: 1,
                p: 2,
                flexGrow: 1,
                marginTop: '1rem',
                color: 'black',
            }}
        >
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="h6" mb={1}>
                    Summary:
                </Typography>
                <Button
                    size="small"
                    variant="contained"
                    disableElevation
                    color="primary"
                    onClick={() => {
                        if (!projectId) return;
                        ProcessesTableLocalStorage.updateColumnFilters(projectId, [
                            { id: 'App', value: (rule.app as IApp)?.name },
                        ]);
                        navigate(`/projects/${projectId}/processing/processes`);
                    }}
                    startIcon={<Cog size={16} />}
                >
                    Automation processes
                </Button>
            </Box>

            <Stepper orientation="vertical" activeStep={4}>
                {/* Step 1: WAITING FOR DATA */}
                <Step>
                    <StepLabel>
                        <Box>
                            <Box mb={1}>
                                <Typography variant="subtitle2" fontWeight="bold">
                                    WAITING FOR DATA
                                </Typography>
                                <Typography
                                    variant="body2"
                                    sx={{ fontSize: '12px' }}
                                    color="text.secondary"
                                    mb={1}
                                    display="block"
                                >
                                    Waiting on required inputs in order to process the data with this app. Note: If the
                                    input data are coming from another app that is currently processing, this app will
                                    automatically run once that app has completed successfully.
                                </Typography>
                            </Box>

                            <TableContainer
                                sx={{
                                    padding: '0 1rem',
                                    width: '100%',
                                    boxSizing: 'border-box',
                                    maxHeight: 160,
                                    overflowY: 'auto',
                                }}
                            >
                                <Table size="small">
                                    <TableBody>
                                        {waitingGroups.map((group) => (
                                            <SidePanelContentsRuleSummaryWaitingRow
                                                key={group.subSesId}
                                                group={group}
                                                rule={rule}
                                            />
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    </StepLabel>
                </Step>

                {/* Step 2: REQUIRES ATTENTION */}
                <Step>
                    <StepLabel>
                        <Box>
                            <Box mb={1}>
                                <Typography variant="subtitle2" fontWeight="bold">
                                    REQUIRES ATTENTION
                                </Typography>
                                <Typography
                                    variant="body2"
                                    sx={{ fontSize: '12px' }}
                                    color="text.secondary"
                                    mb={1}
                                    display="block"
                                >
                                    Some apps have failed or there are issues that need to be addressed in order to
                                    continue processing
                                </Typography>
                            </Box>

                            <TableContainer
                                sx={{
                                    padding: '0 1rem',
                                    width: '100%',
                                    boxSizing: 'border-box',
                                    maxHeight: 160,
                                    overflowY: 'auto',
                                }}
                            >
                                <Table size="small">
                                    <TableBody>
                                        {failedGroups.map((group) => (
                                            <TableRow
                                                key={group.subSesId}
                                                onClick={() => {
                                                    if (!projectId) return;
                                                    ProcessesTableLocalStorage.clear(projectId);
                                                    ProcessesTableLocalStorage.updateColumnFilters(projectId, [
                                                        { id: 'App', value: (rule.app as IApp)?.name },
                                                    ]);
                                                    navigate(
                                                        `/projects/${projectId}/processing/processes?type=pipeline&id=${group.taskId}`
                                                    );
                                                }}
                                                sx={{
                                                    backgroundColor: getPastelColorForTaskStatus(ETaskStatus.FAILED),
                                                    cursor: 'pointer',
                                                    '&:hover': { filter: 'brightness(0.8)' },
                                                }}
                                            >
                                                <TableCell>{group.subSesId}</TableCell>
                                            </TableRow>
                                        ))}
                                        {ambiguousGroups.map((group) => (
                                            <TableRow
                                                key={group.subSesId}
                                                onClick={() => {
                                                    if (!projectId) return;
                                                    ProcessesTableLocalStorage.clear(projectId);
                                                    ProcessesTableLocalStorage.updateColumnFilters(projectId, [
                                                        { id: 'App', value: (rule.app as IApp)?.name },
                                                    ]);
                                                    navigate(
                                                        `/projects/${projectId}/processing/processes?type=ambiguous&id=${group.subSesId}`
                                                    );
                                                }}
                                                sx={{
                                                    backgroundColor: getPastelColorForTaskStatus(ETaskStatus.AMBIGUOUS),
                                                    cursor: 'pointer',
                                                    '&:hover': { filter: 'brightness(0.8)' },
                                                }}
                                            >
                                                <TableCell>{group.subSesId}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    </StepLabel>
                </Step>

                {/* Step 3: READY FOR PROCESSING */}
                <Step>
                    <StepLabel>
                        <Box>
                            <Box mb={1}>
                                <Typography variant="subtitle2" fontWeight="bold">
                                    READY FOR PROCESSING
                                </Typography>
                                <Typography
                                    variant="body2"
                                    sx={{ fontSize: '12px' }}
                                    color="text.secondary"
                                    mb={1}
                                    display="block"
                                >
                                    This data is currently being processed or is ready to be processed. If the resource
                                    is stuck, check that resources have been assigned to the app and project.
                                </Typography>
                            </Box>

                            <TableContainer
                                sx={{
                                    padding: '0 1rem',
                                    width: '100%',
                                    boxSizing: 'border-box',
                                    maxHeight: 160,
                                    overflowY: 'auto',
                                }}
                            >
                                <Table size="small">
                                    <TableBody>
                                        {processingGroups.map((group) => (
                                            <TableRow
                                                key={group.subSesId}
                                                onClick={() => {
                                                    if (!projectId) return;
                                                    ProcessesTableLocalStorage.clear(projectId);
                                                    ProcessesTableLocalStorage.updateColumnFilters(projectId, [
                                                        { id: 'App', value: (rule.app as IApp)?.name },
                                                    ]);
                                                    navigate(
                                                        `/projects/${projectId}/processing/processes?type=pipeline&id=${group.taskId}`
                                                    );
                                                }}
                                                sx={{
                                                    backgroundColor: getPastelColorForTaskStatus(ETaskStatus.REQUESTED),
                                                    cursor: 'pointer',
                                                    '&:hover': { filter: 'brightness(0.8)' },
                                                }}
                                            >
                                                <TableCell>{group.subSesId}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    </StepLabel>
                </Step>

                {/* Step 4: COMPLETE */}
                <Step>
                    <StepLabel>
                        <Box>
                            <Box mb={1}>
                                <Typography variant="subtitle2" fontWeight="bold">
                                    COMPLETE
                                </Typography>
                                <Typography
                                    variant="body2"
                                    sx={{ fontSize: '12px' }}
                                    color="text.secondary"
                                    mb={1}
                                    display="block"
                                >
                                    Processing complete
                                </Typography>
                            </Box>

                            <TableContainer
                                sx={{
                                    padding: '0 1rem',
                                    width: '100%',
                                    boxSizing: 'border-box',
                                    maxHeight: 160,
                                    overflowY: 'auto',
                                }}
                            >
                                <Table size="small">
                                    <TableBody>
                                        {completeGroups.map((group) => (
                                            <TableRow
                                                key={group.subSesId}
                                                onClick={() => {
                                                    if (!projectId) return;
                                                    ProcessesTableLocalStorage.clear(projectId);
                                                    ProcessesTableLocalStorage.updateColumnFilters(projectId, [
                                                        { id: 'App', value: (rule.app as IApp)?.name },
                                                    ]);
                                                    navigate(
                                                        `/projects/${projectId}/processing/processes?type=pipeline&id=${group.taskId}`
                                                    );
                                                }}
                                                sx={{
                                                    backgroundColor: getPastelColorForTaskStatus(ETaskStatus.FINISHED),
                                                    cursor: 'pointer',
                                                    '&:hover': { filter: 'brightness(0.8)' },
                                                }}
                                            >
                                                <TableCell>{group.subSesId}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    </StepLabel>
                </Step>
            </Stepper>
        </Paper>
    );
}

export default SidePanelContentsRuleSummary;
