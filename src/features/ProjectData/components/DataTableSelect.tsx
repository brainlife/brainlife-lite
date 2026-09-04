import { Box, Checkbox } from '@mui/material';
import type { DataTableCellContext } from '../hooks/useDataTableState';
import useShiftClickSelection from '../hooks/useShiftClickSelection';

export function DataTableSelectCell({ row, table }: DataTableCellContext) {
    const { handleSelectClick } = useShiftClickSelection(table);

    return (
        <Box onClick={(e) => e.stopPropagation()}>
            <Checkbox
                size="small"
                checked={row.getIsSelected()}
                onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    handleSelectClick(row, e);
                }}
                onChange={(e) => e.stopPropagation()}
                sx={{ padding: '2px' }}
            />
        </Box>
    );
}
