import TableHeaderFilter from '@/components/Table/TableHeaderFilter';
import TableHeaderFilterAutocomplete from '@/components/Table/TableHeaderFilterAutocomplete';
import TableHeaderFilterText from '@/components/Table/TableHeaderFilterText';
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
