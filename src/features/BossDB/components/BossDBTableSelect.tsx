import useShiftClickSelection from '@/lib/useShiftClickSelection';
import { Box, Checkbox } from '@mui/material';
import type { BossDBTableCellContext } from '../hooks/useBossDBTableState';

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
                    padding: '2px',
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
