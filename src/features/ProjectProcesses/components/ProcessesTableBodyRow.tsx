import { getPastelColorForTaskStatus } from '@/hooks/useTaskStatusColor';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { TableCell, TableRow } from '@mui/material';
import { flexRender, Row, Table } from '@tanstack/react-table';
import { TSelectionType } from '../ProjectProcesses';

interface ProcessesTableRowProps {
    row: Row<ITask>;
    table: Table<ITask>;
    onSelectRow: (args: TSelectionType) => void;
    selectedRow: TSelectionType;
}

function ProcessesTableBodyRow({ row, onSelectRow, selectedRow }: ProcessesTableRowProps) {
    return (
        <TableRow
            onClick={() => {
                if (selectedRow?.id === row.id) {
                    onSelectRow(null);
                } else if (row.original.status === ETaskStatus.AMBIGUOUS) {
                    onSelectRow({ type: 'ambiguous', id: row.id });
                } else {
                    onSelectRow({ type: 'pipeline', id: row.id });
                }
            }}
            sx={{
                color: 'primary.main',
                bgcolor: getPastelColorForTaskStatus(row.original.status),
                filter: selectedRow?.id === row.id ? 'brightness(0.8)' : 'brightness(1)',
                ':hover': {
                    filter: 'brightness(0.8)',
                    cursor: 'pointer',
                },
            }}
        >
            {row.getVisibleCells().map((cell) => {
                if (cell.row.getIsGrouped() && ['App', 'Resource'].includes(cell.column.id)) {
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
                            bgcolor:
                                cell.column.id === 'select'
                                    ? getPastelColorForTaskStatus(row.original.status)
                                    : 'inherit',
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
