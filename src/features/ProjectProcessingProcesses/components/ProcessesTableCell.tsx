import TaskStatusIcon from '@/components/TaskStatusIcon';
import { useProjectProcessingNavigation } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext';
import { getChartColorForTaskStatus, getPastelColorForTaskStatus } from '@/hooks/useTaskStatusColor';
import { ETaskStatus } from '@/models/Instance.model';
import { isAutomation } from '@/utils/instance.helpers';
import { isPrimaryTaskServiceName } from '@/utils/Task.helpers';
import { Box, Chip, Tooltip } from '@mui/material';
import { CellContext } from '@tanstack/react-table';
import { Bot } from 'lucide-react';
import { MouseEvent } from 'react';
import { ProcessesTableRow } from '../processesTable.types';

function ProcessesTableCell({ getValue, column, cell }: CellContext<ProcessesTableRow, unknown>) {
    const { processesSidePanelInstance, openProcessesSidePanel, toggleProcessesSelectedTask } =
        useProjectProcessingNavigation();
    const cellValue = getValue();

    if (column.id === 'automation') {
        const showBot = isAutomation(cell.row.original.instance);

        if (!showBot) return null;
        return (
            <Tooltip title="This process was created from your automation">
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Bot size={18} color="var(--mui-palette-blue-800)" />
                </Box>
            </Tooltip>
        );
    }

    if (column.id === 'Status') {
        return (
            <Box>
                <TaskStatusIcon status={cellValue as ETaskStatus} />
            </Box>
        );
    }

    if (column.id === 'Start Date' || column.id === 'Last Updated') {
        if (!cellValue) return null;
        const formattedDate = new Date(cellValue as string).toLocaleString();
        return <Box sx={{ whiteSpace: 'nowrap' }}>{formattedDate}</Box>;
    }

    if (column.id === 'App') {
        const apps = cell.row.original.apps;
        const instanceId = cell.row.original.instance._id;
        const filteredServices = apps.filter((service) => isPrimaryTaskServiceName(service.service));

        const handleAppChipClick = (event: MouseEvent, taskId: string | undefined) => {
            event.stopPropagation();
            if (!instanceId) return;

            if (processesSidePanelInstance === instanceId) {
                if (taskId) toggleProcessesSelectedTask(taskId, true);
                return;
            }

            openProcessesSidePanel(instanceId, taskId ? [taskId] : undefined);
        };

        return (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, alignItems: 'center' }}>
                {filteredServices.map((service, index) => (
                    <Tooltip key={service.taskId ?? index} title={service.name} placement="top">
                        <Chip
                            clickable
                            size="small"
                            label={service.name}
                            onClick={(event) => handleAppChipClick(event, service.taskId)}
                            sx={{
                                borderRadius: '4px',
                                height: 20,
                                maxWidth: 70,
                                width: 70,
                                bgcolor: getPastelColorForTaskStatus(service.status),
                                border: '1px solid',
                                borderColor: getChartColorForTaskStatus(service.status),
                                '& .MuiChip-label': {
                                    px: 0.5,
                                    fontSize: 10,
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                },
                                '&:hover': {
                                    bgcolor: getPastelColorForTaskStatus(service.status),
                                    borderColor: getChartColorForTaskStatus(service.status),
                                    filter: 'brightness(0.9)',
                                },
                            }}
                        />
                    </Tooltip>
                ))}
            </Box>
        );
    }

    return <Box sx={{ whiteSpace: 'nowrap' }}>{(cellValue as string) || ''}</Box>;
}

export default ProcessesTableCell;
