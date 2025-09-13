import { ITask } from '@/models/Instance.model';
import { Box, Typography } from '@mui/material';
import { HeaderContext } from '@tanstack/react-table';
import { PropsWithChildren } from 'react';
import ProcessesTableHeaderFilter from './ProcessesTableHeaderFilter';
import ProcessesTableHeaderSort from './ProcessesTableHeaderSort';

function ProcessesTableHeader({ column, table }: PropsWithChildren<HeaderContext<ITask, unknown>>) {
    return (
        <Box sx={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
            <Typography variant="body2">{column.id}</Typography>
            {column.getCanSort() && <ProcessesTableHeaderSort table={table} column={column} />}
            {column.getCanFilter() && <ProcessesTableHeaderFilter table={table} column={column} />}
        </Box>
    );
}

export default ProcessesTableHeader;
