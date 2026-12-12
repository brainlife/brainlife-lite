import { IRuleLogGroup } from '@/domains/rule/useGetRuleLog';
import { Box, Table, TableBody, TableCell, TableContainer, TableRow, Typography } from '@mui/material';

function PipelineAppNodeModalSummaryProcessing({
    groups,
    onGoToProcesses,
}: {
    groups: IRuleLogGroup[];
    onGoToProcesses: (options?: { selectedInstance?: string | null }) => void;
}) {
    return (
        <Box>
            <Typography variant="body2" color="text.secondary" mb={1.5}>
                Data that is currently being processed or is ready to be processed. If the resource is stuck, check that
                resources have been assigned to the app and project.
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
                                    cursor: 'pointer',
                                    '&:hover': { backgroundColor: 'action.hover' },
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

export default PipelineAppNodeModalSummaryProcessing;
