import { IBrainlifeLiteApp } from '@/models/App.model';
import { Checkbox, Tooltip } from '@mui/material';
import { CellContext, HeaderContext } from '@tanstack/react-table';

export function AppsTableSelectCell({ row, table }: CellContext<IBrainlifeLiteApp, unknown>) {
    const disabledIds = table.getState().globalFilter as Set<string> | undefined;

    // this is just for disable styling, the actual logic is already implemented via enableRowSelection
    const disabledIdsExist = disabledIds && disabledIds.size > 0;
    const shouldDisable = disabledIdsExist && !!row.original._id && disabledIds.has(row.original._id);

    if (!row.getIsGrouped()) {
        return (
            <Tooltip
                title={shouldDisable ? 'This app is not compatible with the data in this pipeline' : ''}
                placement="right"
            >
                <Checkbox
                    checked={row.getIsSelected()}
                    disabled={shouldDisable}
                    // onClick={row.getToggleSelectedHandler()}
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
