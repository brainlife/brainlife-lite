import { ETaskStatus, ITask } from '@/models/Instance.model';
import { Box, Checkbox } from '@mui/material';
import { CellContext, HeaderContext } from '@tanstack/react-table';

export function ProcessesTableSelectCell({ row }: CellContext<ITask, unknown>) {
    const handleSelectCell = (_: React.ChangeEvent<HTMLInputElement>, checked: boolean) => {
        row.toggleSelected(checked);
    };

    return (
        <Box>
            <Checkbox
                checked={row.getIsSelected()}
                sx={{ color: 'black', padding: '4px' }}
                onChange={handleSelectCell}
                size="small"
                disabled={row.original.status === ETaskStatus.UNKNOWN}
            />
        </Box>
    );
}

export function ProcessesTableSelectHeader({ table }: HeaderContext<ITask, unknown>) {
    const isSelected = table.getIsAllRowsSelected();
    const isIndeterminate = table.getIsSomeRowsSelected();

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
