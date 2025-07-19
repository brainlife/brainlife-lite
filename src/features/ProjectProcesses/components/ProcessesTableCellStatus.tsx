import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import { ETaskStatus } from '@/models/Instance.model';
import { Box, CircularProgress } from '@mui/material';
import { CellContext } from '@tanstack/react-table';
import { CheckCircle, Clock, XCircle } from 'lucide-react';
import { PropsWithChildren } from 'react';

function ProcessesTableCellStatus({ getValue }: PropsWithChildren<CellContext<IFlowchartTask, unknown>>) {
    const cellValue = getValue() as ETaskStatus;

    switch (cellValue) {
        case ETaskStatus.FINISHED:
            return <CheckCircle color="green" size={18} />;
        case ETaskStatus.FAILED:
            return <XCircle color="red" size={18} />;
        case ETaskStatus.RUNNING:
            return <CircularProgress size={16} />;
        case ETaskStatus.REQUESTED:
            return <Clock size={18} style={{ color: 'var(--mui-palette-info-dark)' }} />;
        default:
            break;
    }

    return (
        <Box>
            <Box>{cellValue}</Box>
        </Box>
    );
}

export default ProcessesTableCellStatus;
