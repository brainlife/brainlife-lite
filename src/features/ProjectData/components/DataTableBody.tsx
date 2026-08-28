import { TableBody } from '@mui/material';
import { useRef } from 'react';
import { type DataTableInstance, type DataTableRow } from '../hooks/useDataTableState';
import useShiftClickSelection from '../hooks/useShiftClickSelection';
import DataTableBodyRow, { type DataTableBodyRowCallbackRefs } from './DataTableBodyRow';

function DataTableBody({ table, onRowClick }: { table: DataTableInstance; onRowClick?: (row: DataTableRow) => void }) {
    const { handleSelectClick } = useShiftClickSelection(table);
    const canSelect = Boolean(table.getColumn('select'));
    const callbackRefs = useRef<DataTableBodyRowCallbackRefs>({ onRowClick, handleSelectClick });
    callbackRefs.current.onRowClick = onRowClick;
    callbackRefs.current.handleSelectClick = handleSelectClick;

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
                        callbackRefs={callbackRefs}
                    />
                ));
            })}
        </TableBody>
    );
}

export default DataTableBody;
