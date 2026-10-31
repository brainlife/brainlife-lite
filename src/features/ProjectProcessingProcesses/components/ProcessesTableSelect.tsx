import { Box, Checkbox } from '@mui/material';
import { CellContext, HeaderContext } from '@tanstack/react-table';
import { ProcessesTableRow } from '../processesTable.types';

export function ProcessesTableSelectCell({ row }: CellContext<ProcessesTableRow, unknown>) {
    return (
        <Box>
            <Checkbox
                checked={row.getIsSelected()}
                sx={{ color: 'black', padding: '4px' }}
                onChange={row.getToggleSelectedHandler()}
                size="small"
            />
        </Box>
    );
}

export function ProcessesTableSelectHeader({ table }: HeaderContext<ProcessesTableRow, unknown>) {
    const isSelected = table.getIsAllPageRowsSelected();
    const isIndeterminate = table.getIsSomePageRowsSelected() && !isSelected;

    return (
        <Box sx={{ paddingLeft: '4px' }}>
            <Checkbox
                indeterminate={isIndeterminate}
                checked={isSelected}
                onChange={table.getToggleAllPageRowsSelectedHandler()}
                sx={{ color: 'black', padding: '4px' }}
                size="small"
            />
        </Box>
    );
}
