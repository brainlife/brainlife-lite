import { IBrainlifeLiteApp } from '@/models/App.model';
import { Checkbox, Tooltip } from '@chakra-ui/react';
import { CellContext, HeaderContext } from '@tanstack/react-table';
import { ChangeEvent, useCallback } from 'react';

export function AppsTableSelectCell({ row, table }: CellContext<IBrainlifeLiteApp, unknown>) {
    const disableDatasetIds = table.options.meta?.disabledDatasetIds;
    console.log({ disableDatasetIds });

    const handleSelect = useCallback(
        (e: ChangeEvent<HTMLInputElement>) => {
            table.toggleAllRowsSelected(false);
            row.toggleSelected(e.target.checked);
        },
        [row, table]
    );

    // this is just for disable styling, the actual logic is already implemented via enableRowSelection
    const disabledDatasetIdsExists = disableDatasetIds && disableDatasetIds.size > 0;
    const shouldDisable = disabledDatasetIdsExists && !!row.original._id && disableDatasetIds.has(row.original._id);

    if (!row.getIsGrouped()) {
        return (
            <Tooltip
                label={shouldDisable ? 'This app is not compatible with the data in this pipeline' : ''}
                zIndex={999}
                shouldWrapChildren
                placement="right"
            >
                <Checkbox
                    borderColor="primary.200"
                    size="lg"
                    isDisabled={shouldDisable}
                    isChecked={row.getIsSelected()}
                    ml="3"
                    onChange={handleSelect}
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
            size="lg"
            borderColor="primary.200"
            onChange={table.getToggleAllRowsSelectedHandler()}
            isIndeterminate={isIndeterminate}
            isChecked={isChecked}
        />
    );
}
