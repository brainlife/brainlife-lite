import TaskStatusIcon from '@/components/TaskStatusIcon';
import { getChartColorForTaskStatus, getPastelColorForTaskStatus } from '@/hooks/useTaskStatusColor';
import { ETaskStatus } from '@/models/Instance.model';
import { isAutomation } from '@/utils/instance.helpers';
import { Box, Chip, Tooltip, Typography } from '@mui/material';
import { CellContext } from '@tanstack/react-table';
import { Bot } from 'lucide-react';
import { ProcessesTableAppPreview, ProcessesTableRow } from '../processesTable.types';

const APP_STATUS_PRIORITY: ETaskStatus[] = [
    ETaskStatus.FAILED,
    ETaskStatus.RUNNING,
    ETaskStatus.RUNNING_SYNC,
    ETaskStatus.REQUESTED,
    ETaskStatus.STOP_REQUESTED,
    ETaskStatus.STOPPED,
    ETaskStatus.WAITING,
    ETaskStatus.FINISHED,
    ETaskStatus.OK,
    ETaskStatus.UNKNOWN,
];

function pickWorseAppStatus(current: ETaskStatus | undefined, next: ETaskStatus): ETaskStatus {
    if (!current) return next;
    const currentRank = APP_STATUS_PRIORITY.indexOf(current);
    const nextRank = APP_STATUS_PRIORITY.indexOf(next);
    const safeCurrent = currentRank === -1 ? APP_STATUS_PRIORITY.length : currentRank;
    const safeNext = nextRank === -1 ? APP_STATUS_PRIORITY.length : nextRank;
    return safeNext < safeCurrent ? next : current;
}

function collectGroupedAppPreviews(subRows: { original: ProcessesTableRow }[]): ProcessesTableAppPreview[] {
    const byName = new Map<string, ETaskStatus>();
    for (const subRow of subRows) {
        for (const app of subRow.original.apps) {
            byName.set(app.name, pickWorseAppStatus(byName.get(app.name), app.status));
        }
    }
    return Array.from(byName.entries()).map(([name, status]) => ({ name, status }));
}

function ProcessesTableCell({ getValue, column, cell }: CellContext<ProcessesTableRow, unknown>) {
    const cellValue = getValue();
    const isGrouped = cell.row.getIsGrouped();

    if (column.id === 'automation') {
        const showBot = isGrouped
            ? cell.row.subRows.some((subRow) => isAutomation(subRow.original.instance))
            : isAutomation(cell.row.original.instance);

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
        if (isGrouped) {
            const leafStatuses = cell.row.subRows.map(
                (subRow) => (subRow.original.instance.status as ETaskStatus | undefined) ?? ETaskStatus.UNKNOWN
            );
            const uniqueStatuses = Array.from(new Set(leafStatuses));
            return (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    {uniqueStatuses.map((status) => (
                        <TaskStatusIcon key={status} status={status} />
                    ))}
                </Box>
            );
        }

        return (
            <Box>
                <TaskStatusIcon status={cellValue as ETaskStatus} />
            </Box>
        );
    }

    if (column.id === 'Start Date' || column.id === 'Last Updated') {
        if (isGrouped) {
            const dates = cell.row.subRows
                .map((subRow) =>
                    column.id === 'Start Date'
                        ? subRow.original.instance.create_date
                        : subRow.original.instance.update_date
                )
                .filter((date): date is string => !!date)
                .map((date) => new Date(date).getTime());

            if (dates.length === 0) return null;
            const aggregate = column.id === 'Start Date' ? Math.min(...dates) : Math.max(...dates);
            return <Box sx={{ whiteSpace: 'nowrap' }}>{new Date(aggregate).toLocaleString()}</Box>;
        }

        if (!cellValue) return null;
        const formattedDate = new Date(cellValue as string).toLocaleString();
        return <Box sx={{ whiteSpace: 'nowrap' }}>{formattedDate}</Box>;
    }

    if (column.id === 'App' && isGrouped) {
        const apps = collectGroupedAppPreviews(cell.row.subRows);

        return (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, alignItems: 'center' }}>
                {apps.map((app) => (
                    <Tooltip key={app.name} title={app.name} placement="top">
                        <Chip
                            size="small"
                            label={app.name}
                            sx={{
                                borderRadius: '4px',
                                height: 20,
                                maxWidth: 88,
                                bgcolor: getPastelColorForTaskStatus(app.status),
                                border: '1px solid',
                                borderColor: getChartColorForTaskStatus(app.status),
                                '& .MuiChip-label': {
                                    px: 0.75,
                                    fontSize: 11,
                                    lineHeight: 1.2,
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                },
                            }}
                        />
                    </Tooltip>
                ))}
            </Box>
        );
    }

    if (column.id === 'Subject / Session') {
        const instanceCount = isGrouped ? cell.row.subRows.length : 0;

        return (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <Typography variant="body2">{(cellValue as string) || ''}</Typography>
                {instanceCount > 1 && (
                    <Typography variant="caption" color="text.secondary">
                        ({instanceCount})
                    </Typography>
                )}
            </Box>
        );
    }

    return <Box sx={{ whiteSpace: 'nowrap' }}>{(cellValue as string) || ''}</Box>;
}

export default ProcessesTableCell;
