import useShiftClickSelection, {
    type ShiftClickSelectHandler,
} from '@/features/ProjectData/hooks/useShiftClickSelection';
import { Box, TableBody, TableCell, TableRow } from '@mui/material';
import { flexRender, type Row } from '@tanstack/react-table';
import { type MouseEvent } from 'react';
import { SUBJECT_SESSION_COLUMN_ID } from '../hooks/useDANDITableState.helpers';
import type { DANDITableInstance, DANDITableRow } from '../hooks/useDANDITableState';

const STICKY_TOP_OFFSET = 31;

function DANDITableBodyRow({
    row,
    isFirstInGroup,
    isLastInGroup,
    groupSize,
    handleSelectClick,
}: {
    row: Row<DANDITableRow>;
    isFirstInGroup: boolean;
    isLastInGroup: boolean;
    groupSize: number;
    handleSelectClick: ShiftClickSelectHandler<DANDITableRow>;
}) {
    return (
        <TableRow
            sx={{
                '&:hover td:not([data-group-cell])': {
                    backgroundColor: 'grey.200',
                },
            }}
            onMouseDown={(event: MouseEvent) => {
                if (row.getCanSelect() && event.shiftKey) event.preventDefault();
            }}
            onClick={(event: MouseEvent) => {
                if (row.getCanSelect() && event.shiftKey) handleSelectClick(row, event);
            }}
        >
            {row.getVisibleCells().map((cell) => {
                const isSubjectSession = cell.column.id === SUBJECT_SESSION_COLUMN_ID;
                if (isSubjectSession && !isFirstInGroup) return null;

                return (
                    <TableCell
                        key={cell.id}
                        rowSpan={isSubjectSession ? groupSize : undefined}
                        data-group-cell={isSubjectSession ? true : undefined}
                        align={cell.column.id === 'Size' ? 'right' : 'left'}
                        sx={{
                            paddingY: '4px !important',
                            borderBottom: isLastInGroup || isSubjectSession ? undefined : 'none',
                            ...(isSubjectSession && {
                                verticalAlign: 'top',
                            }),
                        }}
                        onClick={(event) => {
                            if (cell.column.id === 'select' || isSubjectSession) event.stopPropagation();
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

function DANDITableBody({ table }: { table: DANDITableInstance }) {
    const { handleSelectClick } = useShiftClickSelection(table);

    return (
        <TableBody>
            {table.getGroupedRowModel().rows.flatMap((group) => {
                const assetRows = group.getIsGrouped() ? group.subRows : [group];
                const groupSize = assetRows.length;
                return assetRows.map((row, index) => (
                    <DANDITableBodyRow
                        key={row.id}
                        row={row}
                        isFirstInGroup={index === 0}
                        isLastInGroup={index === groupSize - 1}
                        groupSize={groupSize}
                        handleSelectClick={handleSelectClick}
                    />
                ));
            })}
        </TableBody>
    );
}

export default DANDITableBody;
