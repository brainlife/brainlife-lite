import TableHeaderSort from '@/components/Table/TableHeaderSort';
import { Box, Typography } from '@mui/material';
import { HeaderContext } from '@tanstack/react-table';
import { PropsWithChildren } from 'react';
import { ProcessesTableRow } from '../processesTable.types';

function ProcessesTableHeader({ column }: PropsWithChildren<HeaderContext<ProcessesTableRow, unknown>>) {
    return (
        <Box sx={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
            <Typography variant="body2">{column.id}</Typography>
            {column.getCanSort() && <TableHeaderSort column={column} />}
        </Box>
    );
}

export default ProcessesTableHeader;
