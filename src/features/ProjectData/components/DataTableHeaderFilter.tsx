import TableHeaderFilter from '@/ui/Table/TableHeaderFilter';
import TableHeaderFilterAutocomplete from '@/ui/Table/TableHeaderFilterAutocomplete';
import DataTableHeaderFilterDatatypes from './DataTableHeaderFilterDatatypes';
import TableHeaderFilterText from '@/ui/Table/TableHeaderFilterText';
import TableHeaderFilterDate from '@/ui/Table/TableHeaderFilterDate';
import DataTableHeaderFilterAnnotations from './DataTableHeaderFilterAnnotations';
import type { DataTableInstance, DataTableColumn } from '../hooks/useDataTableState';

function DataTableHeaderFilter({ table, column }: { table: DataTableInstance; column: DataTableColumn }) {
    return (
        <TableHeaderFilter column={column}>
            {column.id === 'Subject / Session' ? (
                <TableHeaderFilterAutocomplete column={column} />
            ) : column.id === 'Datatype' ? (
                <DataTableHeaderFilterDatatypes column={column} />
            ) : column.id === 'Source' ? (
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
