import { Box, Checkbox } from '@mui/material';
import { ChangeEvent, useCallback } from 'react';
import type { DataTableCellContext, DataTableHeaderContext } from '../hooks/useDataTableState';

export function DataTableSelectCell({ row }: DataTableCellContext) {
    const updateSelected = useCallback(
        (e: ChangeEvent<HTMLInputElement>) => {
            e.stopPropagation();
            row.subRows.forEach((subrow) => subrow.toggleSelected(e.target.checked));
        },
        [row.subRows]
    );

    if (row.getIsGrouped() && row.depth === 0) {
        const isChecked = row.subRows.every((row) => row.getIsSelected());
        const isIndeterminate = row.subRows.some((row) => row.getIsSelected()) && !isChecked;

        return (
            <Box onClick={(e) => e.stopPropagation()}>
                <Checkbox
                    size="small"
                    checked={isChecked}
                    indeterminate={isIndeterminate}
                    onChange={updateSelected}
                    sx={{ padding: '2px' }}
                />
            </Box>
        );
    }

    return (
        <Box onClick={(e) => e.stopPropagation()}>
            <Checkbox
                size="small"
                checked={row.getIsSelected()}
                onChange={row.getToggleSelectedHandler()}
                sx={{ padding: '2px' }}
            />
        </Box>
    );
}

export function DataTableSelectHeader({ table }: DataTableHeaderContext) {
    const isChecked = table.getIsAllRowsSelected();
    const isIndeterminate = table.getSelectedRowModel().rows.length > 0 && !isChecked;
    return (
        <Box sx={{ padding: '0px 4px' }}>
            <Checkbox
                size="small"
                sx={{ padding: '2px' }}
                onChange={table.getToggleAllRowsSelectedHandler()}
                indeterminate={isIndeterminate}
                checked={isChecked}
            />
        </Box>
    );
}
