import { ITask } from '@/models/Instance.model';
import { Box, IconButton, useTheme } from '@mui/material';
import { Column, Table } from '@tanstack/react-table';
import { ArrowDown } from 'lucide-react';

function ProcessesTableHeaderSort({ column }: { table: Table<ITask>; column: Column<ITask, unknown> }) {
    const theme = useTheme();

    const handleSort = () => {
        const currentSort = column.getIsSorted();

        if (currentSort === false) {
            // First click: sort ascending
            column.toggleSorting(false);
        } else if (currentSort === 'asc') {
            // Second click: sort descending
            column.toggleSorting(true);
        } else {
            // Third click: remove sorting
            column.clearSorting();
        }
    };

    const isSorted = column.getIsSorted();
    const isDescending = isSorted === 'desc';

    const iconColor = isSorted ? theme.palette.primary.main : 'lightgray';
    const rotation = isDescending ? 180 : 0;

    return (
        <Box>
            <IconButton sx={{ marginLeft: '4px' }} size="small" onClick={handleSort}>
                <ArrowDown
                    size="16"
                    color={iconColor}
                    style={{ transform: `rotate(${rotation}deg)`, transition: 'transform 0.2s ease' }}
                />
            </IconButton>
        </Box>
    );
}

export default ProcessesTableHeaderSort;
