import { useCallback } from 'react';
import type { DataTableInstance, DataTableRowInstance } from './useDataTableState';

export type ShiftClickSelectEvent = { shiftKey: boolean };
export type ShiftClickSelectHandler = (row: DataTableRowInstance, event: ShiftClickSelectEvent) => void;

const anchorByTable = new WeakMap<DataTableInstance, { current: string | null }>();

function getAnchorRef(table: DataTableInstance) {
    let anchorRef = anchorByTable.get(table);
    if (!anchorRef) {
        anchorRef = { current: null };
        anchorByTable.set(table, anchorRef);
    }
    return anchorRef;
}

function getSelectableRows(table: DataTableInstance): DataTableRowInstance[] {
    return table.getGroupedRowModel().rows.flatMap((group) => (group.getIsGrouped() ? group.subRows : [group]));
}

function getAnchorId(row: DataTableRowInstance): string {
    return row.original._id ?? row.id;
}

function useShiftClickSelection(table: DataTableInstance) {
    const anchorIdRef = getAnchorRef(table);

    const handleSelectClick = useCallback<ShiftClickSelectHandler>(
        (row, event) => {
            const selectableRows = getSelectableRows(table);

            if (event.shiftKey && anchorIdRef.current) {
                const anchorIndex = selectableRows.findIndex(
                    (selectableRow) => getAnchorId(selectableRow) === anchorIdRef.current
                );
                const clickedIndex = selectableRows.findIndex((selectableRow) => selectableRow.id === row.id);

                if (anchorIndex !== -1 && clickedIndex !== -1) {
                    const start = Math.min(anchorIndex, clickedIndex);
                    const end = Math.max(anchorIndex, clickedIndex);
                    table.setRowSelection((old) => {
                        const next = { ...old };
                        for (let index = start; index <= end; index++) {
                            next[selectableRows[index].id] = true;
                        }
                        return next;
                    });
                    return;
                }
            }

            row.toggleSelected();
            anchorIdRef.current = getAnchorId(row);
        },
        [anchorIdRef, table]
    );

    return { handleSelectClick };
}

export default useShiftClickSelection;
