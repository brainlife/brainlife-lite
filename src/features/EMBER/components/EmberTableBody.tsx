import useShiftClickSelection, {
    type ShiftClickSelectHandler,
} from '@/features/ProjectData/hooks/useShiftClickSelection';
import { Box, TableBody, TableCell, TableRow } from '@mui/material';
import { flexRender, type Row } from '@tanstack/react-table';
import { type MouseEvent } from 'react';
import { SUBJECT_SESSION_COLUMN_ID } from '../hooks/useEmberTableState.helpers';
import type { EmberTableInstance, EmberTableRow } from '../hooks/useEmberTableState';

const STICKY_TOP_OFFSET = 30;

function EmberTableBodyRow({
    row,
    isFirstInGroup,
    isLastInGroup,
    groupSize,
    handleSelectClick,
}: {
    row: Row<EmberTableRow>;
    isFirstInGroup: boolean;
    isLastInGroup: boolean;
    groupSize: number;
    handleSelectClick: ShiftClickSelectHandler<EmberTableRow>;
}) {
    return (
        <TableRow
            sx={{
                cursor: 'pointer',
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
                            padding: '2px 8px !important',
                            borderBottom: isLastInGroup || isSubjectSession ? undefined : 'none',
                            ...(isSubjectSession && {
                                verticalAlign: 'top',
                                cursor: 'default',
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

function EmberTableBody({ table }: { table: EmberTableInstance }) {
    const { handleSelectClick } = useShiftClickSelection(table);

    return (
        <TableBody>
            {table.getGroupedRowModel().rows.flatMap((group) => {
                const assetRows = group.getIsGrouped() ? group.subRows : [group];
                const groupSize = assetRows.length;
                return assetRows.map((row, index) => (
                    <EmberTableBodyRow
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

export default EmberTableBody;
