import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import TaskStatusIcon from '@/components/TaskStatusIcon';
import { ETaskStatus } from '@/models/Instance.model';
import { Box } from '@mui/material';
import { CellContext } from '@tanstack/react-table';
import { PropsWithChildren } from 'react';

function ProcessesTableCellStatus({ getValue }: PropsWithChildren<CellContext<IFlowchartTask, unknown>>) {
    const cellValue = getValue() as ETaskStatus;

    return (
        <Box>
            <Box>
                <TaskStatusIcon status={cellValue} />
            </Box>
        </Box>
    );
}

export default ProcessesTableCellStatus;
