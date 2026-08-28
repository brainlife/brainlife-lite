import { TableBody } from '@mui/material';
import { type DataTableInstance, type DataTableRow } from '../hooks/useDataTableState';
import useShiftClickSelection from '../hooks/useShiftClickSelection';
import DataTableBodyRow from './DataTableBodyRow';

function DataTableBody({ table, onRowClick }: { table: DataTableInstance; onRowClick?: (row: DataTableRow) => void }) {
    const { handleSelectClick } = useShiftClickSelection(table);
    const canSelect = Boolean(table.getColumn('select'));

    return (
        <TableBody>
            {table.getGroupedRowModel().rows.flatMap((group) => {
                const datasetRows = group.getIsGrouped() ? group.subRows : [group];
                const groupSize = datasetRows.length;

                return datasetRows.map((row, index) => (
                    <DataTableBodyRow
                        key={row.id}
                        row={row}
                        isSelected={row.getIsSelected()}
                        isFirstInGroup={index === 0}
                        isLastInGroup={index === groupSize - 1}
                        groupSize={groupSize}
                        canSelect={canSelect}
                        onRowClick={onRowClick}
                        handleSelectClick={handleSelectClick}
                    />
                ));
            })}
        </TableBody>
    );
}

export default DataTableBody;
