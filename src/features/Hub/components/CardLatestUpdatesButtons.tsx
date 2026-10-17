import { buildProcessesPath } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext.helpers';
import { getMuiPaletteColorForTaskStatus } from '@/hooks/useTaskStatusColor';
import { ETaskStatus } from '@/models/Instance.model';
import { Box, Button, Tooltip } from '@mui/material';
import { useNavigate } from 'react-router-dom';

function StatusButtons({
    statusCounts,
    projectId,
    ruleName,
}: {
    statusCounts: Partial<Record<ETaskStatus, number>>;
    projectId: string;
    ruleName: string | undefined;
}) {
    const navigate = useNavigate();

    const handleStatusClick = (status: ETaskStatus, e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent parent click handlers
        navigate(
            buildProcessesPath(projectId, {
                ...(ruleName ? { app: ruleName } : {}),
                status,
            })
        );
    };

    return (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
            {Object.entries(statusCounts).map(([status, count]) => {
                const color = getMuiPaletteColorForTaskStatus(status as ETaskStatus);

                return (
                    <Tooltip key={status} title={`${count} new task(s) ${status}`} placement="top">
                        <Button
                            variant="contained"
                            color={color}
                            size="small"
                            disableElevation
                            onClick={(e) => handleStatusClick(status as ETaskStatus, e)}
                            sx={{
                                minWidth: 20,
                                height: 20,
                                px: 0.5,
                                py: 0,
                                fontSize: '0.65rem',
                                borderRadius: 999,
                                lineHeight: 1,
                            }}
                        >
                            {count}
                        </Button>
                    </Tooltip>
                );
            })}
        </Box>
    );
}

export default StatusButtons;
