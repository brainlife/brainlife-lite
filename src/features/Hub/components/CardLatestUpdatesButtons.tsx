import { ProcessesTableLocalStorage } from '@/features/ProjectProcessingProcesses/hooks/useProcessesTableStateLocalStorage.utils';
import { getMuiPaletteColorForTaskStatus } from '@/hooks/useTaskStatusColor';
import { ETaskStatus } from '@/models/Instance.model';
import { Badge, Box, IconButton, Tooltip } from '@mui/material';
import { CircleCheck, CirclePause, CircleSlash, CircleX, LoaderCircle, Send } from 'lucide-react';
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
        ProcessesTableLocalStorage.clear(projectId);
        const filters = [];
        if (ruleName) {
            filters.push({ id: 'App', value: ruleName });
        }
        filters.push({ id: 'Status', value: status });
        ProcessesTableLocalStorage.updateColumnFilters(projectId, filters);
        navigate(`/projects/${projectId}/processing/processes`);
    };

    return (
        <Box sx={{ display: 'flex' }}>
            {Object.entries(statusCounts).map(([status, count]) => {
                const color = getMuiPaletteColorForTaskStatus(status as ETaskStatus);

                return (
                    <Tooltip key={status} title={`${count} new task(s) ${status}`} placement="top">
                        <IconButton
                            color={color}
                            size="small"
                            onClick={(e) => handleStatusClick(status as ETaskStatus, e)}
                        >
                            <Badge
                                badgeContent={statusCounts[status as ETaskStatus]}
                                color={color}
                                slotProps={{
                                    badge: {
                                        sx: {
                                            top: '-3px',
                                            right: '-3px',
                                            fontSize: '8px',
                                            padding: '0',
                                            height: '16px',
                                            minWidth: '16px',
                                        },
                                    },
                                }}
                            >
                                {status === ETaskStatus.FINISHED ? (
                                    <CircleCheck size={20} />
                                ) : status === ETaskStatus.FAILED ? (
                                    <CircleX size={20} />
                                ) : status === ETaskStatus.STOPPED || status === ETaskStatus.STOP_REQUESTED ? (
                                    <CirclePause size={20} />
                                ) : status === ETaskStatus.REMOVE_REQUESTED || status === ETaskStatus.REMOVED ? (
                                    <CircleSlash size={20} />
                                ) : status === ETaskStatus.REQUESTED ? (
                                    <Send size={20} />
                                ) : status === ETaskStatus.RUNNING ? (
                                    <LoaderCircle size={20} />
                                ) : null}
                            </Badge>
                        </IconButton>
                    </Tooltip>
                );
            })}
        </Box>
    );
}

export default StatusButtons;
