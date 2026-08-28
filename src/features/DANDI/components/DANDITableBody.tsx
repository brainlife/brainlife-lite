import useShiftClickSelection from '@/features/ProjectData/hooks/useShiftClickSelection';
import { TableBody, TableCell, TableRow } from '@mui/material';
import { flexRender } from '@tanstack/react-table';
import type { MouseEvent } from 'react';
import type { DANDITableInstance } from '../hooks/useDANDITableState';

function DANDITableBody({ table }: { table: DANDITableInstance }) {
    const { handleSelectClick } = useShiftClickSelection(table);

    return (
        <TableBody>
            {table.getRowModel().rows.map((row) => (
                <TableRow
                    key={row.id}
                    hover
                    onMouseDown={(event: MouseEvent) => {
                        if (row.getCanSelect() && event.shiftKey) {
                            event.preventDefault();
                        }
                    }}
                    onClick={(event: MouseEvent) => {
                        if (row.getCanSelect() && event.shiftKey) {
                            handleSelectClick(row, event);
                        }
                    }}
                >
                    {row.getVisibleCells().map((cell) => (
                        <TableCell
                            key={cell.id}
                            align={cell.column.id === 'Size' ? 'right' : 'left'}
                            sx={{ p: cell.column.id === 'select' ? 0.5 : undefined }}
                        >
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                    ))}
                </TableRow>
            ))}
        </TableBody>
    );
}

export default DANDITableBody;
