import { useProjectProcessingNavigation } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext';
import { taskQueries } from '@/hooks/taskQueries';
import { IRuleLogGroup } from '@/hooks/useGetRuleLog';
import { getPastelColorForTaskStatus } from '@/hooks/useTaskStatusColor';
import { ETaskStatus } from '@/models/Instance.model';
import { Box, Skeleton, Table, TableBody, TableCell, TableContainer, TableRow, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';

function PipelineAppNodeModalSummaryAttention({
    failedGroups,
    appService,
    ambiguousGroups,
}: {
    failedGroups: IRuleLogGroup[];
    appService: string | undefined;
    ambiguousGroups: IRuleLogGroup[];
}) {
    const { goToProcesses, goToSummary } = useProjectProcessingNavigation();
    const { data, isLoading } = useQuery(taskQueries.byIds([...failedGroups.map((group) => group.taskId)]));

    if (isLoading) {
        return <Skeleton variant="rectangular" height={120} />;
    }

    const handleRowClick = (group: IRuleLogGroup) => {
        const task = data?.find((task) => task._id === group.taskId);
        if (task) {
            goToProcesses({
                selectedInstance: task.instance_id,
                selectedTaskIds: [group.taskId],
                filters: { status: ETaskStatus.FAILED, app: appService },
            });
        }
    };

    return (
        <Box>
            <Typography variant="body2" color="text.secondary" mb={1.5}>
                Apps that have failed, or issues that need to be addressed in order to continue processing.
            </Typography>
            <TableContainer sx={{ maxHeight: 320, overflowY: 'auto' }}>
                <Table size="small">
                    <TableBody>
                        {failedGroups.map((group) => (
                            <TableRow
                                key={group.subSesId}
                                onClick={() => handleRowClick(group)}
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
                                onClick={() => goToSummary()}
                                sx={{
                                    backgroundColor: getPastelColorForTaskStatus(ETaskStatus.AMBIGUOUS),
                                    cursor: 'pointer',
                                    '&:hover': { filter: 'brightness(0.8)' },
                                }}
                            >
                                <TableCell>{group.subSesId}</TableCell>
                            </TableRow>
                        ))}
                        {failedGroups.length + ambiguousGroups.length === 0 && (
                            <TableRow>
                                <TableCell sx={{ py: 1, px: 0 }}>
                                    <Typography variant="body2" color="text.secondary">
                                        No subjects
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
}

export default PipelineAppNodeModalSummaryAttention;
