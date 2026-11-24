import { Box, TableCell, TableRow } from '@mui/material';
import { flexRender } from '@tanstack/react-table';
import { memo, type MouseEvent } from 'react';
import { SUBJECT_SESSION_COLUMN_ID, type DataTableRow, type DataTableRowInstance } from '../hooks/useDataTableState';
import type { ShiftClickSelectHandler } from '../hooks/useShiftClickSelection';

const STICKY_TOP_OFFSET = 30;

type DataTableBodyRowProps = {
    row: DataTableRowInstance;
    isSelected: boolean;
    isFirstInGroup: boolean;
    isLastInGroup: boolean;
    groupSize: number;
    canSelect: boolean;
    onRowClick?: (row: DataTableRow) => void;
    handleSelectClick: ShiftClickSelectHandler<DataTableRow>;
};

function DataTableBodyRow({
    row,
    isFirstInGroup,
    isLastInGroup,
    groupSize,
    canSelect,
    onRowClick,
    handleSelectClick,
}: DataTableBodyRowProps) {
    return (
        <TableRow
            sx={{
                cursor: 'pointer',
                '&:hover td:not([data-group-cell])': {
                    backgroundColor: 'action.hover',
                },
            }}
            onMouseDown={(event: MouseEvent) => {
                if (canSelect && event.shiftKey) {
                    event.preventDefault();
                }
            }}
            onClick={(event: MouseEvent) => {
                if (canSelect && event.shiftKey) {
                    handleSelectClick(row, event);
                    return;
                }
                onRowClick?.(row.original);
            }}
        >
            {row.getVisibleCells().map((cell) => {
                const isSubjectSession = cell.column.id === SUBJECT_SESSION_COLUMN_ID;
                if (isSubjectSession && !isFirstInGroup) {
                    return null;
                }

                return (
                    <TableCell
                        key={cell.id}
                        rowSpan={isSubjectSession ? groupSize : undefined}
                        data-group-cell={isSubjectSession ? true : undefined}
                        sx={{
                            padding: '1px 8px !important',
                            ...(cell.column.id === 'Source' && { width: '100%', maxWidth: 0 }),
                            borderBottom: isLastInGroup || isSubjectSession ? undefined : 'none',
                            ...(isSubjectSession && {
                                verticalAlign: 'top',
                                cursor: 'default',
                            }),
                        }}
                        onClick={(e) => {
                            if (cell.column.id === 'select' || cell.column.id === 'Actions' || isSubjectSession) {
                                e.stopPropagation();
                            }
                        }}
                    >
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                ...(isSubjectSession && {
                                    position: 'sticky',
                                    top: STICKY_TOP_OFFSET,
                                    minHeight: '24px',
                                    bgcolor: 'background.paper',
                                    zIndex: 1,
                                }),
                            }}
                        >
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </Box>
                    </TableCell>
                );
            })}
        </TableRow>
    );
}

const MemoizedDataTableBodyRow = memo(DataTableBodyRow, (prev, next) => {
    return (
        prev.row.id === next.row.id &&
        prev.row.original === next.row.original &&
        prev.isSelected === next.isSelected &&
        prev.isFirstInGroup === next.isFirstInGroup &&
        prev.isLastInGroup === next.isLastInGroup &&
        prev.groupSize === next.groupSize &&
        prev.canSelect === next.canSelect &&
        prev.onRowClick === next.onRowClick &&
        prev.handleSelectClick === next.handleSelectClick
    );
});

export default MemoizedDataTableBodyRow;
