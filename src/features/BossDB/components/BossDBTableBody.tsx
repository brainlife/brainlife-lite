import useShiftClickSelection, {
    type ShiftClickSelectHandler,
} from '@/features/ProjectData/hooks/useShiftClickSelection';
import { Box, TableCell, TableRow } from '@mui/material';
import { flexRender } from '@tanstack/react-table';
import type { Row } from '@tanstack/react-table';
import { type MouseEvent } from 'react';
import { SUBJECT_SESSION_COLUMN_ID, type BossDBTableRow } from '../BossDB.helpers';
import type { BossDBTableInstance } from '../hooks/useBossDBTableState';

const STICKY_TOP_OFFSET = 31;

function BossDBTableBodyRow({
    row,
    isFirstInGroup,
    isLastInGroup,
    groupSize,
    handleSelectClick,
}: {
    row: Row<BossDBTableRow>;
    isFirstInGroup: boolean;
    isLastInGroup: boolean;
    groupSize: number;
    handleSelectClick: ShiftClickSelectHandler<BossDBTableRow>;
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

function BossDBTableBody({ table }: { table: BossDBTableInstance }) {
    const { handleSelectClick } = useShiftClickSelection(table);

    return (
        <>
            {table.getGroupedRowModel().rows.flatMap((group) => {
                const channelRows = group.getIsGrouped() ? group.subRows : [group];
                const groupSize = channelRows.length;
                return channelRows.map((row, index) => (
                    <BossDBTableBodyRow
                        key={row.id}
                        row={row}
                        isFirstInGroup={index === 0}
                        isLastInGroup={index === groupSize - 1}
                        groupSize={groupSize}
                        handleSelectClick={handleSelectClick}
                    />
                ));
            })}
        </>
    );
}

export default BossDBTableBody;
