import TableHeaderSort from '@/components/Table/TableHeaderSort';
import { ICollection } from '@/domains/collection/Collection.model';
import { Box, Typography } from '@mui/material';
import { HeaderContext } from '@tanstack/react-table';
import CollectionsTableHeaderFilter from './CollectionsTableHeaderFilter';

function CollectionsTableHeader({ column, table }: HeaderContext<ICollection, unknown>) {
    return (
        <Box sx={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
            <Typography variant="body2">{column.id}</Typography>
            {column.getCanSort() && <TableHeaderSort column={column} />}
            {column.getCanFilter() && <CollectionsTableHeaderFilter table={table} column={column} />}
        </Box>
    );
}

export default CollectionsTableHeader;
