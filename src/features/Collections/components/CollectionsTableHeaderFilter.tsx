import TableHeaderFilter from '@/ui/Table/TableHeaderFilter';
import TableHeaderFilterAutocomplete from '@/ui/Table/TableHeaderFilterAutocomplete';
import TableHeaderFilterText from '@/ui/Table/TableHeaderFilterText';
import { ICollection } from '@/domains/collection/Collection.model';
import { Box } from '@mui/material';
import { Column, Table } from '@tanstack/react-table';
import CollectionsTableHeaderFilterDatatypes from './CollectionsTableHeaderFilterDatatypes';

interface CollectionsTableHeaderFilterProps {
    table: Table<ICollection>;
    column: Column<ICollection, unknown>;
}

function ColumnFilterInput({ column, table }: CollectionsTableHeaderFilterProps) {
    if (column.id === 'Name') return <TableHeaderFilterAutocomplete column={column} />;
    if (column.id === 'Authors') return <TableHeaderFilterText column={column} />;
    if (column.id === 'Datatypes') return <CollectionsTableHeaderFilterDatatypes table={table} column={column} />;
    return null;
}

function CollectionsTableHeaderFilter({ column, table }: CollectionsTableHeaderFilterProps) {
    return (
        <Box>
            <TableHeaderFilter column={column}>
                <ColumnFilterInput column={column} table={table} />
            </TableHeaderFilter>
        </Box>
    );
}

export default CollectionsTableHeaderFilter;
