import { IRuleLogGroup } from '@/hooks/useGetRuleLog';
import { getPastelColorForTaskStatus } from '@/hooks/useTaskStatusColor';
import { ETaskStatus } from '@/models/Instance.model';
import { Box, Table, TableBody, TableCell, TableContainer, TableRow, Typography } from '@mui/material';

function PipelineAppNodeModalSummaryFinished({
    groups,
    onGoToProcesses,
}: {
    groups: IRuleLogGroup[];
    onGoToProcesses: (options?: { selectedInstance?: string | null }) => void;
}) {
    return (
        <Box>
            <Typography variant="body2" color="text.secondary" mb={1.5}>
                Finished processes
            </Typography>
            <TableContainer sx={{ maxHeight: 320, overflowY: 'auto' }}>
                <Table size="small">
                    <TableBody>
                        {groups.map((group) => (
                            <TableRow
                                key={group.subSesId}
                                onClick={() =>
                                    onGoToProcesses({
                                        selectedInstance: group.taskId,
                                    })
                                }
                                sx={{
                                    backgroundColor: getPastelColorForTaskStatus(ETaskStatus.FINISHED),
                                    cursor: 'pointer',
                                    '&:hover': { filter: 'brightness(0.8)' },
                                }}
                            >
                                <TableCell>{group.subSesId}</TableCell>
                            </TableRow>
                        ))}
                        {groups.length === 0 && (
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

export default PipelineAppNodeModalSummaryFinished;
