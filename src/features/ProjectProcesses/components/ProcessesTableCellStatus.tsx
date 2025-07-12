import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import { ETaskStatus } from '@/models/Instance.model';
import { Box, CircularProgress, Icon } from '@mui/material';
import { CellContext } from '@tanstack/react-table';
import { CheckCircle, XCircle } from 'lucide-react';
import { PropsWithChildren } from 'react';

function ProcessesTableCellStatus({ getValue }: PropsWithChildren<CellContext<IFlowchartTask, unknown>>) {
    const cellValue = getValue() as ETaskStatus;

    switch (cellValue) {
        case ETaskStatus.FINISHED:
            return (
                <Icon>
                    <CheckCircle color="green" size={18} />
                </Icon>
            );
        case ETaskStatus.FAILED:
            return (
                <Icon>
                    <XCircle color="red" size={18} />
                </Icon>
            );
        case ETaskStatus.RUNNING:
            return (
                <Icon>
                    <CircularProgress size={18} />
                </Icon>
            );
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
