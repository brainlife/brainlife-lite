import TableHeaderFilter from '@/components/Table/TableHeaderFilter';
import TableHeaderFilterAutocomplete from '@/components/Table/TableHeaderFilterAutocomplete';
import { IDataset } from '@/models/Dataset.model';
import { Column, Table } from '@tanstack/react-table';
import CollectionsDataTableHeaderFilterDatatypes from './CollectionsDataTableHeaderFilterDatatypes';
import CollectionsDataTableHeaderFilterAnnotations from './CollectionsDataTableHeaderFilterAnnotations';

function CollectionsDataTableHeaderFilter({
    column,
    table,
}: {
    table: Table<IDataset>;
    column: Column<IDataset, unknown>;
}) {
    return (
        <TableHeaderFilter column={column}>
            {column.id === 'Subject / Session' ? (
                <TableHeaderFilterAutocomplete column={column} />
            ) : column.id === 'Datatype' ? (
                <CollectionsDataTableHeaderFilterDatatypes column={column} />
            ) : column.id === 'Annotations' ? (
                <CollectionsDataTableHeaderFilterAnnotations table={table} column={column} />
            ) : null}
        </TableHeaderFilter>
    );
}

export default CollectionsDataTableHeaderFilter;
