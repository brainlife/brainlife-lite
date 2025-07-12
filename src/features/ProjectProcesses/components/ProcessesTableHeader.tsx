import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import { Box } from '@mui/material';
import { HeaderContext } from '@tanstack/react-table';
import { PropsWithChildren } from 'react';

function ProcessesTableHeader({ column }: PropsWithChildren<HeaderContext<IFlowchartTask, unknown>>) {
    return <Box sx={{ whiteSpace: 'nowrap' }}>{column.id}</Box>;
}

export default ProcessesTableHeader;
