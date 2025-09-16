import TableHeaderFilter from '@/components/Table/TableHeaderFilter';
import TableHeaderFilterAutocomplete from '@/components/Table/TableHeaderFilterAutocomplete';
import { IBrainlifeLiteApp } from '@/models/App.model';
import { Box } from '@chakra-ui/react';
import { Column, Table } from '@tanstack/react-table';
import TableHeaderFilterText from '../../../components/Table/TableHeaderFilterText';
import AppsTableHeaderFilterDatatypes from './AppsTableHeaderFilterDatatypes';

function AppsTableHeaderFilter({
    column,
    table,
}: {
    table: Table<IBrainlifeLiteApp>;
    column: Column<IBrainlifeLiteApp, unknown>;
}) {
    return (
        <Box>
            <TableHeaderFilter column={column}>
                {column.id === 'Type' || column.id === 'Name' || column.id === 'Github' ? (
                    <TableHeaderFilterAutocomplete column={column} />
                ) : column.id === 'Inputs' || column.id === 'Outputs' ? (
                    <AppsTableHeaderFilterDatatypes table={table} column={column} />
                ) : column.id === 'Description' ? (
                    <TableHeaderFilterText column={column} />
                ) : null}
            </TableHeaderFilter>
        </Box>
    );
}

export default AppsTableHeaderFilter;
