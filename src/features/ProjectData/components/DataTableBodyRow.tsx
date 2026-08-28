import { Box, TableCell, TableRow } from '@mui/material';
import { flexRender } from '@tanstack/react-table';
import { memo, type MouseEvent, type MutableRefObject } from 'react';
import { SUBJECT_SESSION_COLUMN_ID, type DataTableRow, type DataTableRowInstance } from '../hooks/useDataTableState';
import type { ShiftClickSelectHandler } from '../hooks/useShiftClickSelection';

const STICKY_TOP_OFFSET = 31;

export type DataTableBodyRowCallbackRefs = {
    onRowClick?: (row: DataTableRow) => void;
    handleSelectClick: ShiftClickSelectHandler;
};

type DataTableBodyRowProps = {
    row: DataTableRowInstance;
    isSelected: boolean;
    isFirstInGroup: boolean;
    isLastInGroup: boolean;
    groupSize: number;
    canSelect: boolean;
    callbackRefs: MutableRefObject<DataTableBodyRowCallbackRefs>;
};

function DataTableBodyRow({
    row,
    isFirstInGroup,
    isLastInGroup,
    groupSize,
    canSelect,
    callbackRefs,
}: DataTableBodyRowProps) {
    return (
        <TableRow
            sx={{
                cursor: 'pointer',
                '&:hover td:not([data-group-cell])': {
                    backgroundColor: 'grey.200',
                },
            }}
            onMouseDown={(event: MouseEvent) => {
                if (canSelect && event.shiftKey) {
                    event.preventDefault();
                }
            }}
            onClick={(event: MouseEvent) => {
                if (canSelect && event.shiftKey) {
                    callbackRefs.current.handleSelectClick(row, event);
                    return;
                }
                callbackRefs.current.onRowClick?.(row.original);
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
                            padding: '2px 8px !important',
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
                                    bgcolor: 'background.paper',
                                    py: 0.25,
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
        prev.canSelect === next.canSelect
    );
});

export default MemoizedDataTableBodyRow;
