import TableHeaderFilter from '@/ui/Table/TableHeaderFilter';
import TableHeaderFilterAutocomplete from '@/ui/Table/TableHeaderFilterAutocomplete';
import TableHeaderFilterText from '@/ui/Table/TableHeaderFilterText';
import { ICollection } from '@/domains/collection/Collection.model';
import { Box } from '@mui/material';
import { Column, Table } from '@tanstack/react-table';
import CollectionsTableHeaderFilterDatatypes from './CollectionsTableHeaderFilterDatatypes';

function CollectionsTableHeaderFilter({
    column,
    table,
}: {
    table: Table<ICollection>;
    column: Column<ICollection, unknown>;
}) {
    return (
        <Box>
            <TableHeaderFilter column={column}>
                {column.id === 'Name' ? (
                    <TableHeaderFilterAutocomplete column={column} />
                ) : column.id === 'Authors' ? (
                    <TableHeaderFilterText column={column} />
                ) : column.id === 'Datatypes' ? (
                    <CollectionsTableHeaderFilterDatatypes table={table} column={column} />
                ) : null}
            </TableHeaderFilter>
        </Box>
    );
}

export default CollectionsTableHeaderFilter;
