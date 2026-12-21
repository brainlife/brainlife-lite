import TableHeaderFilter from '@/ui/Table/TableHeaderFilter';
import TableHeaderFilterAutocomplete from '@/ui/Table/TableHeaderFilterAutocomplete';
import DataTableHeaderFilterDatatypes from './DataTableHeaderFilterDatatypes';
import TableHeaderFilterText from '@/ui/Table/TableHeaderFilterText';
import TableHeaderFilterDate from '@/ui/Table/TableHeaderFilterDate';
import DataTableHeaderFilterAnnotations from './DataTableHeaderFilterAnnotations';
import type { DataTableInstance, DataTableColumn } from './useDataTableState';

function DataTableHeaderFilterInput({ table, column }: { table: DataTableInstance; column: DataTableColumn }) {
    if (column.id === 'Subject / Session') return <TableHeaderFilterAutocomplete column={column} />;
    if (column.id === 'Datatype') return <DataTableHeaderFilterDatatypes column={column} />;
    if (column.id === 'Source') return <TableHeaderFilterText column={column} />;
    if (column.id === 'Created') return <TableHeaderFilterDate column={column} />;
    if (column.id === 'Annotations') return <DataTableHeaderFilterAnnotations table={table} column={column} />;
    return null;
}

function DataTableHeaderFilter({ table, column }: { table: DataTableInstance; column: DataTableColumn }) {
    return (
        <TableHeaderFilter column={column}>
            <DataTableHeaderFilterInput table={table} column={column} />
        </TableHeaderFilter>
    );
}

export default DataTableHeaderFilter;
