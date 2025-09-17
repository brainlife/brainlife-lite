import TableHeaderSort from '@/components/Table/TableHeaderSort';
import { IBrainlifeLiteApp } from '@/models/App.model';
import { Box, Typography } from '@mui/material';
import { HeaderContext } from '@tanstack/react-table';
import { PropsWithChildren } from 'react';
import AppsTableHeaderFilter from './AppsTableHeaderFilter';
import TableHeaderGroup from '@/components/Table/TableHeaderGroup';

function AppsTableHeader({ column, table }: PropsWithChildren<HeaderContext<IBrainlifeLiteApp, unknown>>) {
    return (
        <Box sx={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
            {column.getCanGroup() && <TableHeaderGroup table={table} column={column} />}
            <Typography variant="body2">{column.id}</Typography>
            {column.getCanSort() && <TableHeaderSort column={column} />}
            {column.getCanFilter() && <AppsTableHeaderFilter table={table} column={column} />}
        </Box>
    );
}

export default AppsTableHeader;
