import useShiftClickSelection from '@/features/ProjectData/hooks/useShiftClickSelection';
import { Box, Checkbox } from '@mui/material';
import type { DANDITableCellContext, DANDITableHeaderContext } from '../hooks/useDANDITableState';

export function DANDITableSelectHeader({ table }: DANDITableHeaderContext) {
    const selectableOnPage = table.getRowModel().rows.filter((row) => row.getCanSelect());
    const allPageSelected = selectableOnPage.length > 0 && selectableOnPage.every((row) => row.getIsSelected());
    const somePageSelected = selectableOnPage.some((row) => row.getIsSelected());

    return (
        <Checkbox
            size="small"
            checked={allPageSelected}
            indeterminate={somePageSelected && !allPageSelected}
            disabled={selectableOnPage.length === 0}
            onChange={table.getToggleAllPageRowsSelectedHandler()}
        />
    );
}

export function DANDITableSelectCell({ row, table }: DANDITableCellContext) {
    const { handleSelectClick } = useShiftClickSelection(table);
    const filename = row.original.path.split('/').pop() || row.original.path;

    return (
        <Box onClick={(event) => event.stopPropagation()}>
            <Checkbox
                size="small"
                checked={row.getIsSelected()}
                disabled={!row.getCanSelect()}
                onClick={(event) => {
                    event.stopPropagation();
                    event.preventDefault();
                    handleSelectClick(row, event);
                }}
                onChange={(event) => event.stopPropagation()}
                inputProps={{ 'aria-label': `Select ${filename}` }}
            />
        </Box>
    );
}
