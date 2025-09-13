import { ETaskStatus, ITask } from '@/models/Instance.model';
import { Box, Checkbox } from '@mui/material';
import { CellContext, HeaderContext } from '@tanstack/react-table';

export function ProcessesTableSelectCell({ row }: CellContext<ITask, unknown>) {
    if (row.getIsGrouped() && row.depth === 0) {
        return (
            <Checkbox
                checked={row.getIsSelected()}
                sx={{
                    color: 'black',
                    padding: '4px',
                    visibility: row.original.status === ETaskStatus.AMBIGUOUS ? 'hidden' : 'initial',
                }}
                onChange={row.getToggleSelectedHandler()}
                size="small"
                disabled={row.original.status === ETaskStatus.AMBIGUOUS}
            />
        );
    }

    return (
        <Box>
            <Checkbox
                checked={row.getIsSelected()}
                sx={{
                    color: 'black',
                    padding: '4px',
                    visibility: row.original.status === ETaskStatus.AMBIGUOUS ? 'hidden' : 'initial',
                }}
                onChange={row.getToggleSelectedHandler()}
                size="small"
                disabled={row.original.status === ETaskStatus.AMBIGUOUS}
            />
        </Box>
    );
}

export function ProcessesTableSelectHeader({ table }: HeaderContext<ITask, unknown>) {
    const isSelected = table.getIsAllRowsSelected();
    const isIndeterminate = table.getIsSomeRowsSelected() && !isSelected;

    return (
        <Box>
            <Checkbox
                indeterminate={isIndeterminate}
                checked={isSelected}
                onChange={table.getToggleAllRowsSelectedHandler()}
                sx={{ color: 'black', padding: '4px' }}
                size="small"
            />
        </Box>
    );
}
