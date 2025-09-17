import { IBrainlifeLiteApp } from '@/models/App.model';
import { Checkbox, Tooltip } from '@mui/material';
import { CellContext, HeaderContext } from '@tanstack/react-table';
import { ChangeEvent, useCallback } from 'react';

export function AppsTableSelectCell({ row, table }: CellContext<IBrainlifeLiteApp, unknown>) {
    const disableDatasetIds = table.options.meta?.disabledDatasetIds;

    const handleSelect = useCallback(
        (e: ChangeEvent<HTMLInputElement>) => {
            row.toggleSelected(e.target.checked);
        },
        [row]
    );

    // this is just for disable styling, the actual logic is already implemented via enableRowSelection
    const disabledDatasetIdsExists = disableDatasetIds && disableDatasetIds.size > 0;
    const shouldDisable = disabledDatasetIdsExists && !!row.original._id && disableDatasetIds.has(row.original._id);

    if (!row.getIsGrouped()) {
        return (
            <Tooltip
                title={shouldDisable ? 'This app is not compatible with the data in this pipeline' : ''}
                placement="right"
            >
                <Checkbox
                    checked={row.getIsSelected()}
                    disabled={shouldDisable}
                    onChange={handleSelect}
                    sx={{ ml: 1 }}
                />
            </Tooltip>
        );
    }
}

export function AppsTableSelectHeader({ table }: HeaderContext<IBrainlifeLiteApp, unknown>) {
    const isChecked = table.getIsAllRowsSelected();
    const isIndeterminate = table.getSelectedRowModel().rows.length > 0 && !isChecked;
    return (
        <Checkbox
            onChange={table.getToggleAllRowsSelectedHandler()}
            indeterminate={isIndeterminate}
            checked={isChecked}
        />
    );
}
