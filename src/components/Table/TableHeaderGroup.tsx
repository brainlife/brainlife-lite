import { Box, IconButton } from '@mui/material';
import { Column, Table } from '@tanstack/react-table';
import { ChevronsDownUp, ChevronsUpDown } from 'lucide-react';

function TableHeaderGroup<T>({ column, table }: { table: Table<T>; column: Column<T, unknown> }) {
    const isGrouped = column.getIsGrouped();
    const allExpanded = table.getIsAllRowsExpanded();

    const handleGroup = () => {
        if (allExpanded) {
            table.toggleAllRowsExpanded();
        } else {
            table.toggleAllRowsExpanded(true);
        }
    };

    return (
        <Box>
            {isGrouped && (
                <IconButton sx={{ marginLeft: '4px' }} size="small" onClick={handleGroup}>
                    {allExpanded ? (
                        <ChevronsDownUp color="gray" size="16" />
                    ) : (
                        <ChevronsUpDown color="gray" size="16" />
                    )}
                </IconButton>
            )}
        </Box>
    );
}

export default TableHeaderGroup;
