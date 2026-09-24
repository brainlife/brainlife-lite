import useShiftClickSelection from '@/features/ProjectData/hooks/useShiftClickSelection';
import { Box, Checkbox } from '@mui/material';
import type { DANDITableCellContext } from '../hooks/useDANDITableState';

export function DANDITableSelectCell({ row, table }: DANDITableCellContext) {
    const { handleSelectClick } = useShiftClickSelection(table);
    const filename = row.original.path.split('/').pop() || row.original.path;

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
                inputProps={{ 'aria-label': `Select ${filename}` }}
            />
        </Box>
    );
}
