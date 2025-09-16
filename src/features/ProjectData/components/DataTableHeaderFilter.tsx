import TableHeaderFilter from '@/components/Table/TableHeaderFilter';
import TableHeaderFilterAutocomplete from '@/components/Table/TableHeaderFilterAutocomplete';
import { IDataset } from '@/models/Dataset.model';
import { Column, Table } from '@tanstack/react-table';
import DataTableHeaderFilterDatatypes from './DataTableHeaderFilterDatatypes';
import TableHeaderFilterText from '@/components/Table/TableHeaderFilterText';
import TableHeaderFilterDate from '@/components/Table/TableHeaderFilterDate';
import DataTableHeaderFilterAnnotations from './DataTableHeaderFilterAnnotations';

function DataTableHeaderFilter({ table, column }: { table: Table<IDataset>; column: Column<IDataset, unknown> }) {
    return (
        <TableHeaderFilter column={column}>
            {column.id === 'Subject / Session' ? (
                <TableHeaderFilterAutocomplete column={column} />
            ) : column.id === 'Datatype' ? (
                <DataTableHeaderFilterDatatypes column={column} />
            ) : column.id === 'Description' ? (
                <TableHeaderFilterText column={column} />
            ) : column.id === 'Created' ? (
                <TableHeaderFilterDate column={column} />
            ) : column.id === 'Annotations' ? (
                <DataTableHeaderFilterAnnotations table={table} column={column} />
            ) : null}
        </TableHeaderFilter>
    );
}

export default DataTableHeaderFilter;
