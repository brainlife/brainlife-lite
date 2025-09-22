import { IDataset } from '@/models/Dataset.model';
import { Box, Checkbox, Tooltip } from '@mui/material';
import { CellContext, HeaderContext } from '@tanstack/react-table';
import { ChangeEvent, useCallback } from 'react';

export function DataTableSelectCell({ row, table }: CellContext<IDataset, unknown>) {
    const disableDatasetIds = table.options.meta?.disabledDatasetIds;

    const updateSelected = useCallback(
        (e: ChangeEvent<HTMLInputElement>) => {
            e.stopPropagation();
            if (disableDatasetIds) {
                row.subRows.forEach((subrow) => {
                    if (subrow?.original._id && !disableDatasetIds.has(subrow.original._id)) {
                        subrow.toggleSelected(!subrow.getIsSelected());
                    }
                });
            } else {
                row.subRows.forEach((subrow) => subrow.toggleSelected(e.target.checked));
            }
        },
        [row.subRows, disableDatasetIds]
    );

    // this is just for disable styling, the actual logic is already implemented via enableRowSelection
    const disabledDatasetIdsExists = disableDatasetIds && disableDatasetIds.size > 0;
    const shouldDisable = disabledDatasetIdsExists && !!row.original._id && disableDatasetIds.has(row.original._id);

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
    } else {
        return (
            <Tooltip
                title={shouldDisable ? 'This data failed to store, or is already in the pipeline' : ''}
                placement="right"
            >
                <Box onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                        size="small"
                        disabled={shouldDisable}
                        checked={row.getIsSelected()}
                        onChange={row.getToggleSelectedHandler()}
                        sx={{ padding: '2px' }}
                    />
                </Box>
            </Tooltip>
        );
    }
}

export function DataTableSelectHeader({ table }: HeaderContext<IDataset, unknown>) {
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
