import TableHeaderSort from '@/components/Table/TableHeaderSort';
import { IDataset } from '@/models/Dataset.model';
import { Box, Typography } from '@mui/material';
import { HeaderContext } from '@tanstack/react-table';
import { PropsWithChildren } from 'react';
import DataTableHeaderFilter from './DataTableHeaderFilter';
import TableHeaderGroup from '@/components/Table/TableHeaderGroup';

function DataTableHeader({ column, table }: PropsWithChildren<HeaderContext<IDataset, unknown>>) {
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
