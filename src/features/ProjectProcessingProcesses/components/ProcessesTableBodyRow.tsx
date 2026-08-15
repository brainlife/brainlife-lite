import { TableCell, TableRow } from '@mui/material';
import { flexRender, Row, Table } from '@tanstack/react-table';
import useProcessesSidePanelState from '../hooks/useProcessesSidePanelState';
import { isProcessesTableColumnVisible, ProcessesTableRow } from '../processesTable.types';

interface ProcessesTableRowProps {
    row: Row<ProcessesTableRow>;
    table: Table<ProcessesTableRow>;
}

function ProcessesTableBodyRow({ row, table }: ProcessesTableRowProps) {
    const { selectedItem, open, close } = useProcessesSidePanelState();
    const isGrouped = table.getState().grouping.length > 0;
    const isSidePanelOpen = Boolean(selectedItem);
    const instanceId = row.original.instance._id ?? '';
    const isSelected =
        selectedItem?.id === instanceId ||
        (isGrouped && row.subRows.some((subRow) => subRow.original.instance._id === selectedItem?.id));

    return (
        <TableRow
            onClick={() => {
                if (!instanceId) return;
                if (selectedItem?.id === instanceId) {
                    close();
                } else {
                    open({
                        type: 'pipeline',
                        id: instanceId,
                    });
                }
            }}
            sx={{
                bgcolor: isSelected ? 'action.selected' : 'transparent',
                ':hover': {
                    bgcolor: 'action.hover',
                    cursor: 'pointer',
                },
            }}
        >
            {row.getVisibleCells().map((cell) => {
                if (
                    !isProcessesTableColumnVisible(cell.column.id, {
                        isGrouped,
                        isSidePanelOpen,
                    })
                ) {
                    return null;
                }

                return (
                    <TableCell
                        key={cell.id}
                        onClick={(e) => {
                            if (cell.column.id === 'select') {
                                e.stopPropagation();
                            }
                        }}
                        sx={{
                            padding: '4px 8px',
                            position: cell.column.id === 'select' ? 'sticky' : 'initial',
                            left: cell.column.id === 'select' ? 0 : undefined,
                            bgcolor: cell.column.id === 'select' ? 'inherit' : undefined,
                        }}
                    >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                );
            })}
        </TableRow>
    );
}

export default ProcessesTableBodyRow;
