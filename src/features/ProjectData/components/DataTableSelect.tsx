import { IDataset } from '@/models/Dataset.model';
import { Box, Checkbox, Tooltip } from '@chakra-ui/react';
import { CellContext, HeaderContext } from '@tanstack/react-table';
import { ChangeEvent, useCallback } from 'react';

export function DataTableSelectCell({ row, table }: CellContext<IDataset, unknown>) {
    const disableDatasetIds = table.options.meta?.disabledDatasetIds;

    const updateSelected = useCallback(
        (e: ChangeEvent<HTMLInputElement>) => {
            e.stopPropagation();
            e.preventDefault();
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
                    size="lg"
                    isChecked={isChecked}
                    isIndeterminate={isIndeterminate}
                    onChange={updateSelected}
                    borderColor="primary.200"
                    ml="2"
                />
            </Box>
        );
    } else {
        return (
            <Tooltip
                label={shouldDisable ? 'This data object is already in the pipeline' : ''}
                shouldWrapChildren
                placement="right"
            >
                <Box onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                        borderColor="primary.200"
                        size="lg"
                        isDisabled={shouldDisable}
                        isChecked={row.getIsSelected()}
                        ml="2"
                        onChange={row.getToggleSelectedHandler()}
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
        <Checkbox
            size="lg"
            borderColor="primary.200"
            onChange={table.getToggleAllRowsSelectedHandler()}
            isIndeterminate={isIndeterminate}
            isChecked={isChecked}
        />
    );
}
