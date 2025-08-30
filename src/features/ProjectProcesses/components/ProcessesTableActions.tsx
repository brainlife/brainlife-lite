import { ITask } from '@/models/Instance.model';
import { Box, Button } from '@mui/material';
import { RowSelectionState, Table } from '@tanstack/react-table';
import { TrashIcon } from 'lucide-react';

function ProcessesTableActions({ table }: { table: Table<ITask>; selected: RowSelectionState }) {
    // get all selected rows, either grouped or not
    const numSelected = table.getGroupedSelectedRowModel().rows.length;

    const handleDeleteTasks = () => {
        const selectedRows = table.getSelectedRowModel().rows;
        console.log({ selectedRows });
    };

    return (
        <Box>
            {numSelected > 0 && (
                <Button
                    onClick={handleDeleteTasks}
                    sx={{
                        fontSize: '10px',
                        padding: '3px 6px',
                        whiteSpace: 'nowrap',
                        marginRight: '4px',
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
