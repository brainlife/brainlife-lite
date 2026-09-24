import useShiftClickSelection from '@/features/ProjectData/hooks/useShiftClickSelection';
import { Box, Checkbox } from '@mui/material';
import type { Row } from '@tanstack/react-table';
import type { BossDBTableRow } from '../BossDB.helpers';
import type {
    BossDBTableCellContext,
    BossDBTableHeaderContext,
    BossDBTableInstance,
} from '../hooks/useBossDBTableState';

function selectableChannelRows(table: BossDBTableInstance): Row<BossDBTableRow>[] {
    return table
        .getGroupedRowModel()
        .rows.flatMap((group) => (group.getIsGrouped() ? group.subRows : [group]))
        .filter((row) => row.getCanSelect());
}

export function BossDBTableSelectHeader({ table }: BossDBTableHeaderContext) {
    const selectableOnPage = selectableChannelRows(table);
    const allPageSelected = selectableOnPage.length > 0 && selectableOnPage.every((row) => row.getIsSelected());
    const somePageSelected = selectableOnPage.some((row) => row.getIsSelected());

    return (
        <Checkbox
            size="small"
            sx={{ padding: '0px !important', alignSelf: 'center' }}
            checked={allPageSelected}
            indeterminate={somePageSelected && !allPageSelected}
            disabled={selectableOnPage.length === 0}
            onChange={() => {
                table.setRowSelection((current) => {
                    const next = { ...current };
                    for (const row of selectableOnPage) {
                        if (allPageSelected) delete next[row.id];
                        else next[row.id] = true;
                    }
                    return next;
                });
            }}
        />
    );
}

export function BossDBTableSelectCell({ row, table }: BossDBTableCellContext) {
    const { handleSelectClick } = useShiftClickSelection(table);
    const channelName = row.original.channel?.name;

    return (
        <Box onClick={(event) => event.stopPropagation()} sx={{ display: 'flex', alignItems: 'center' }}>
            <Checkbox
                size="small"
                checked={row.getIsSelected()}
                disabled={!row.getCanSelect()}
                sx={{
                    display: row.getCanSelect() ? 'inherit' : 'none',
                    padding: '0px !important',
                    alignSelf: 'center',
                }}
                onClick={(event) => {
                    event.stopPropagation();
                    event.preventDefault();
                    handleSelectClick(row, event);
                }}
                onChange={(event) => event.stopPropagation()}
                inputProps={{
                    'aria-label': channelName
                        ? `Select ${channelName} in ${row.original.experiment}`
                        : 'Select channel',
                }}
            />
        </Box>
    );
}
