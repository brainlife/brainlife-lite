import TableHeaderGroup from '@/components/Table/TableHeaderGroup';
import TableHeaderSort from '@/components/Table/TableHeaderSort';
import { ICollectionDataset } from '@/models/Dataset.model';
import { Box, Typography } from '@mui/material';
import { HeaderContext } from '@tanstack/react-table';
import CollectionsDataTableHeaderFilter from './CollectionsDataTableHeaderFilter';

function CollectionsDataTableHeader({ table, column }: HeaderContext<ICollectionDataset, unknown>) {
    return (
        <Box sx={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
            {column.getCanGroup() && <TableHeaderGroup table={table} column={column} />}
            <Typography variant="body2">{column.id}</Typography>
            {column.getCanSort() && <TableHeaderSort column={column} />}
            {column.getCanFilter() && <CollectionsDataTableHeaderFilter table={table} column={column} />}
        </Box>
    );
}

export default CollectionsDataTableHeader;
