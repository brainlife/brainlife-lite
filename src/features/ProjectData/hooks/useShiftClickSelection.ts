import type { Row, Table } from '@tanstack/react-table';
import { useCallback } from 'react';

export type ShiftClickSelectEvent = { shiftKey: boolean };
export type ShiftClickSelectHandler<TData = unknown> = (row: Row<TData>, event: ShiftClickSelectEvent) => void;

const anchorByTable = new WeakMap<object, { current: string | null }>();

function getAnchorRef(table: object) {
    let anchorRef = anchorByTable.get(table);
    if (!anchorRef) {
        anchorRef = { current: null };
        anchorByTable.set(table, anchorRef);
    }
    return anchorRef;
}

function getSelectableRows<TData>(table: Table<TData>): Row<TData>[] {
    return table
        .getGroupedRowModel()
        .rows.flatMap((group) => (group.getIsGrouped() ? group.subRows : [group]))
        .filter((row) => row.getCanSelect());
}

function getAnchorId<TData>(row: Row<TData>): string {
    const original = row.original as { _id?: string };
    return original._id ?? row.id;
}

function useShiftClickSelection<TData>(table: Table<TData>) {
    const anchorIdRef = getAnchorRef(table);

    const handleSelectClick = useCallback<ShiftClickSelectHandler<TData>>(
        (row, event) => {
            const selectableRows = getSelectableRows(table);

            if (event.shiftKey && anchorIdRef.current) {
                const anchorIndex = selectableRows.findIndex(
                    (selectableRow) => getAnchorId(selectableRow) === anchorIdRef.current
                );
                const clickedIndex = selectableRows.findIndex((selectableRow) => selectableRow.id === row.id);

                if (anchorIndex !== -1 && clickedIndex !== -1) {
                    table.setRowSelection((old) => {
                        const next = { ...old };
                        const start = Math.min(anchorIndex, clickedIndex);
                        const end = Math.max(anchorIndex, clickedIndex);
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
