import TaskStatusIcon from '@/components/TaskStatusIcon';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { Box } from '@mui/material';
import { CellContext } from '@tanstack/react-table';

function ProcessesTableCell({ getValue, column }: CellContext<ITask, unknown>) {
    const cellValue = getValue();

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

    return <Box sx={{ whiteSpace: 'nowrap' }}>{cellValue as string}</Box>;
}

export default ProcessesTableCell;
