import TableHeaderSort from '@/components/Table/TableHeaderSort';
import { Box, Typography } from '@mui/material';
import { PropsWithChildren } from 'react';
import DataTableHeaderFilter from './DataTableHeaderFilter';
import TableHeaderGroup from '@/components/Table/TableHeaderGroup';
import type { DataTableHeaderContext } from '../hooks/useDataTableState';

function DataTableHeader({ column, table }: PropsWithChildren<DataTableHeaderContext>) {
    return (
        <Box sx={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
            {column.getCanGroup() && <TableHeaderGroup table={table} column={column} />}
            <Typography variant="body2">{column.id}</Typography>
            {column.getCanSort() && <TableHeaderSort column={column} />}
            {column.getCanFilter() && <DataTableHeaderFilter table={table} column={column} />}
        </Box>
    );
}

export default DataTableHeader;
