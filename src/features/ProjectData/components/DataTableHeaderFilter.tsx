import TableHeaderFilter from '@/components/Table/TableHeaderFilter';
import TableHeaderFilterAutocomplete from '@/components/Table/TableHeaderFilterAutocomplete';
import DataTableHeaderFilterDatatypes from './DataTableHeaderFilterDatatypes';
import TableHeaderFilterText from '@/components/Table/TableHeaderFilterText';
import TableHeaderFilterDate from '@/components/Table/TableHeaderFilterDate';
import DataTableHeaderFilterAnnotations from './DataTableHeaderFilterAnnotations';
import type { DataTableInstance, DataTableColumn } from '../hooks/useDataTableState';

function DataTableHeaderFilter({ table, column }: { table: DataTableInstance; column: DataTableColumn }) {
    return (
        <TableHeaderFilter column={column}>
            {column.id === 'Subject' || column.id === 'Session' ? (
                <TableHeaderFilterAutocomplete column={column} />
            ) : column.id === 'Datatype' ? (
                <DataTableHeaderFilterDatatypes column={column} />
            ) : column.id === 'Description / Asset' ? (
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
