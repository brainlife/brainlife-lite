import { ITask } from '@/models/Instance.model';
import { Box, Button } from '@mui/material';
import { RowSelectionState, Table } from '@tanstack/react-table';
import { TrashIcon } from 'lucide-react';

function ProcessesTableActions({ table }: { table: Table<ITask>; selected: RowSelectionState }) {
    const numSelected = table.getSelectedRowModel().rows.length;

    const handleDeleteTasks = () => {};

    return (
        <Box>
            {numSelected > 0 && (
                <Button
                    onClick={handleDeleteTasks}
                    sx={{
                        fontSize: '10px',
                        padding: '3px 6px',
                        whiteSpace: 'nowrap',
                    }}
                    size="small"
                    variant="contained"
                    disableElevation
                    color="error"
                >
                    <TrashIcon style={{ marginRight: '4px' }} size={14} />
                    Delete ({numSelected})
                </Button>
            )}
        </Box>
    );
}

export default ProcessesTableActions;
