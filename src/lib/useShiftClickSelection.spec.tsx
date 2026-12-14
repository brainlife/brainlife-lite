import { act, renderHook } from '@testing-library/react';
import type { Row, Table } from '@tanstack/react-table';
import useShiftClickSelection from './useShiftClickSelection';

type FakeRow = { _id?: string };
type FakeRowInstance = Row<FakeRow>;

function createFakeTable(options: { ids: string[] } | { groups: string[][] }) {
    const selection: Record<string, boolean> = {};

    function createLeaf(id: string): FakeRowInstance {
        return {
            id,
            original: { _id: id },
            subRows: [],
            getIsGrouped: () => false,
            getCanSelect: () => true,
            getIsSelected: () => Boolean(selection[id]),
            toggleSelected: (value?: boolean) => {
                selection[id] = value ?? !selection[id];
            },
        } as unknown as FakeRowInstance;
    }

    const rows =
        'groups' in options
            ? options.groups.map((ids, groupIndex) => {
                  const subRows = ids.map(createLeaf);
                  return {
                      id: `group-${groupIndex}`,
                      original: {},
                      subRows,
                      getIsGrouped: () => true,
                      getIsSelected: () => subRows.every((row) => row.getIsSelected()),
                      toggleSelected: () => {},
                  } as unknown as FakeRowInstance;
              })
            : options.ids.map(createLeaf);

    const table = {
        getGroupedRowModel: () => ({ rows }),
        setRowSelection: (updater: (old: Record<string, boolean>) => Record<string, boolean>) => {
            const next = updater({ ...selection });
            for (const id of Object.keys(selection)) {
                delete selection[id];
            }
            Object.assign(selection, next);
        },
    } as unknown as Table<FakeRow>;

    const leaves = rows.flatMap((row) => (row.getIsGrouped() ? row.subRows : [row]));

    return { table, leaves };
}

function selectedLeafIds(leaves: FakeRowInstance[]) {
    return leaves.filter((row) => row.getIsSelected()).map((row) => row.id);
}

describe('useShiftClickSelection', () => {
    it('toggles a single row and uses it as the shift-click anchor', () => {
        const { table, leaves } = createFakeTable({ ids: ['a', 'b', 'c', 'd'] });
        const { result } = renderHook(() => useShiftClickSelection(table));

        act(() => result.current.handleSelectClick(leaves[0], { shiftKey: false }));
        act(() => result.current.handleSelectClick(leaves[2], { shiftKey: true }));

        expect(selectedLeafIds(leaves)).toEqual(['a', 'b', 'c']);
    });

    it('keeps the original anchor across subsequent shift-clicks', () => {
        const { table, leaves } = createFakeTable({ ids: ['a', 'b', 'c', 'd', 'e'] });
        const { result } = renderHook(() => useShiftClickSelection(table));

        act(() => result.current.handleSelectClick(leaves[0], { shiftKey: false }));
        act(() => result.current.handleSelectClick(leaves[2], { shiftKey: true }));
        act(() => result.current.handleSelectClick(leaves[4], { shiftKey: true }));

        expect(selectedLeafIds(leaves)).toEqual(['a', 'b', 'c', 'd', 'e']);
    });

    it('selects a range in reverse order', () => {
        const { table, leaves } = createFakeTable({ ids: ['a', 'b', 'c', 'd'] });
        const { result } = renderHook(() => useShiftClickSelection(table));

        act(() => result.current.handleSelectClick(leaves[3], { shiftKey: false }));
        act(() => result.current.handleSelectClick(leaves[1], { shiftKey: true }));

        expect(selectedLeafIds(leaves)).toEqual(['b', 'c', 'd']);
    });

    it('adds the new range without clearing rows selected before the anchor', () => {
        const { table, leaves } = createFakeTable({ ids: ['a', 'b', 'c', 'd', 'e'] });
        const { result } = renderHook(() => useShiftClickSelection(table));

        act(() => result.current.handleSelectClick(leaves[0], { shiftKey: false }));
        act(() => result.current.handleSelectClick(leaves[2], { shiftKey: false }));
        act(() => result.current.handleSelectClick(leaves[4], { shiftKey: true }));

        expect(selectedLeafIds(leaves)).toEqual(['a', 'c', 'd', 'e']);
    });

    it('treats a shift-click with no anchor as a regular toggle', () => {
        const { table, leaves } = createFakeTable({ ids: ['a', 'b', 'c'] });
        const { result } = renderHook(() => useShiftClickSelection(table));

        act(() => result.current.handleSelectClick(leaves[1], { shiftKey: true }));

        expect(selectedLeafIds(leaves)).toEqual(['b']);
    });

    it('selects across grouped subject rows in visual order', () => {
        const { table, leaves } = createFakeTable({
            groups: [
                ['a', 'b'],
                ['c', 'd'],
            ],
        });
        const { result } = renderHook(() => useShiftClickSelection(table));

        act(() => result.current.handleSelectClick(leaves[0], { shiftKey: false }));
        act(() => result.current.handleSelectClick(leaves[3], { shiftKey: true }));

        expect(selectedLeafIds(leaves)).toEqual(['a', 'b', 'c', 'd']);
    });

    it('shares the shift-click anchor across hook calls for the same table', () => {
        const { table, leaves } = createFakeTable({ ids: ['a', 'b', 'c', 'd'] });
        const { result: checkbox } = renderHook(() => useShiftClickSelection(table));
        const { result: row } = renderHook(() => useShiftClickSelection(table));

        act(() => checkbox.current.handleSelectClick(leaves[0], { shiftKey: false }));
        act(() => row.current.handleSelectClick(leaves[3], { shiftKey: true }));

        expect(selectedLeafIds(leaves)).toEqual(['a', 'b', 'c', 'd']);
    });

    it('skips rows that cannot be selected when filling a shift-click range', () => {
        const { table, leaves } = createFakeTable({ ids: ['a', 'b', 'c', 'd'] });
        leaves[1].getCanSelect = () => false;
        const { result } = renderHook(() => useShiftClickSelection(table));

        act(() => result.current.handleSelectClick(leaves[0], { shiftKey: false }));
        act(() => result.current.handleSelectClick(leaves[3], { shiftKey: true }));

        expect(selectedLeafIds(leaves)).toEqual(['a', 'c', 'd']);
    });
});
