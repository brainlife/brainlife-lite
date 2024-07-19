import { IDataset } from '@/models/Dataset.model';
import { Checkbox } from '@chakra-ui/react';
import { CellContext, HeaderContext } from '@tanstack/react-table';
import { ChangeEvent, useCallback } from 'react';

export function ProjectWorkflowDataTableSelectCell({ row }: CellContext<IDataset, unknown>) {
    const updateSelected = useCallback(
        (e: ChangeEvent<HTMLInputElement>) => {
            row.subRows.forEach((subrow) => subrow.toggleSelected(e.target.checked));
        },
        [row.subRows]
    );

    if (row.getIsGrouped() && row.depth === 0) {
        const isChecked = row.subRows.every((row) => row.getIsSelected());
        const isIndeterminate = row.subRows.some((row) => row.getIsSelected()) && !isChecked;

        return <Checkbox size="lg" isChecked={isChecked} isIndeterminate={isIndeterminate} onChange={updateSelected} />;
    } else {
        return <Checkbox size="lg" isChecked={row.getIsSelected()} ml="3" onChange={row.getToggleSelectedHandler()} />;
    }
}

export function ProjectWorkflowDataTableSelectHeader({ table }: HeaderContext<IDataset, unknown>) {
    const isChecked = table.getIsAllRowsSelected();
    const isIndeterminate = table.getSelectedRowModel().rows.length > 0 && !isChecked;
    return (
        <Checkbox
            size="lg"
            onChange={table.getToggleAllRowsSelectedHandler()}
            isIndeterminate={isIndeterminate}
            isChecked={isChecked}
        />
    );
}
