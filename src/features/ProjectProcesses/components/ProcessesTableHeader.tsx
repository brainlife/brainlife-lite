import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import { Box, IconButton, Typography } from '@mui/material';
import { HeaderContext } from '@tanstack/react-table';
import { ArrowDown, ArrowDownAZ, Filter, FilterIcon } from 'lucide-react';
import { PropsWithChildren } from 'react';
import ProcessesTableHeaderFilter from './ProcessesTableHeaderFilter';

function ProcessesTableHeader({ column, table }: PropsWithChildren<HeaderContext<IFlowchartTask, unknown>>) {
    return (
        <Box sx={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
            <Typography variant="body2">{column.id}</Typography>
            {column.getCanSort() && (
                <IconButton sx={{ marginLeft: '4px' }} size="small">
                    <ArrowDown size="20" color="lightgray" />
                    {/* <ArrowDownAZ size="20" color="lightgray" /> */}
                </IconButton>
            )}
            {column.getCanFilter() && <ProcessesTableHeaderFilter column={column} table={table} />}
            <IconButton></IconButton>
        </Box>
    );
}

export default ProcessesTableHeader;
