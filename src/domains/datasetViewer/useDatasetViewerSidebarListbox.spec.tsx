import { IDataset } from '@/domains/dataset/Dataset.model';
import { act, renderHook } from '@testing-library/react';
import { KeyboardEvent, useEffect } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { DatasetSidebarItem } from './DatasetViewerSidebar.helpers';
import { useDatasetViewerSidebarListbox } from './useDatasetViewerSidebarListbox';

const makeItem = (id: string, isSelectionDisabled = false): DatasetSidebarItem => ({
    id,
    dataset: { _id: id } as IDataset,
    label: id,
    details: [],
    isSelected: true,
    isSelectionDisabled,
    disableReason: '',
    tagsLabel: '',
});

const keyEvent = (key: string, target: Element = document.createElement('div')) =>
    ({ key, target, preventDefault: vi.fn() }) as unknown as KeyboardEvent<HTMLUListElement> & {
        preventDefault: ReturnType<typeof vi.fn>;
    };

function setup(items: DatasetSidebarItem[]) {
    const onToggleDataset = vi.fn();
    const view = renderHook(({ list }) => useDatasetViewerSidebarListbox(list, onToggleDataset), {
        initialProps: { list: items },
    });
    const nodes = items.map(() => document.createElement('div'));
    nodes.forEach((node, index) => {
        node.focus = vi.fn();
        act(() => view.result.current.setOptionRef(index, node));
    });
    return { view, nodes, onToggleDataset };
}

describe('useDatasetViewerSidebarListbox', () => {
    const items = [makeItem('a'), makeItem('b', true), makeItem('c')];

    it('moves focus with arrows, skipping disabled items', () => {
        const { view, nodes } = setup(items);
        const down = keyEvent('ArrowDown');
        act(() => view.result.current.handleListboxKeyDown(down));
        expect(down.preventDefault).toHaveBeenCalled();
        expect(nodes[2].focus).toHaveBeenCalled();
        expect(view.result.current.activeOptionIndex).toBe(2);

        act(() => view.result.current.handleListboxKeyDown(keyEvent('ArrowUp')));
        expect(nodes[0].focus).toHaveBeenCalled();
        expect(view.result.current.activeOptionIndex).toBe(0);
    });

    it('stays put at the edge', () => {
        const { view, nodes } = setup(items);
        act(() => view.result.current.handleListboxKeyDown(keyEvent('ArrowUp')));
        expect(nodes[0].focus).not.toHaveBeenCalled();
        expect(view.result.current.activeOptionIndex).toBe(0);
    });

    it('jumps to the last and first enabled items with End and Home', () => {
        const { view, nodes } = setup(items);
        const end = keyEvent('End');
        act(() => view.result.current.handleListboxKeyDown(end));
        expect(end.preventDefault).toHaveBeenCalled();
        expect(view.result.current.activeOptionIndex).toBe(2);
        expect(nodes[2].focus).toHaveBeenCalled();
        const home = keyEvent('Home');
        act(() => view.result.current.handleListboxKeyDown(home));
        expect(home.preventDefault).toHaveBeenCalled();
        expect(view.result.current.activeOptionIndex).toBe(0);
    });

    it('focuses item 0 with End when it is the only enabled item', () => {
        const { view, nodes } = setup([makeItem('a'), makeItem('b', true)]);
        act(() => view.result.current.handleListboxKeyDown(keyEvent('End')));
        expect(nodes[0].focus).toHaveBeenCalled();
    });

    it('does not throw when the target option has no ref', () => {
        const view = renderHook(() => useDatasetViewerSidebarListbox(items, vi.fn()));
        expect(() => act(() => view.result.current.handleListboxKeyDown(keyEvent('ArrowDown')))).not.toThrow();
        expect(view.result.current.activeOptionIndex).toBe(0);
    });

    it('ignores keys when the list is empty', () => {
        const onToggleDataset = vi.fn();
        const view = renderHook(() => useDatasetViewerSidebarListbox([], onToggleDataset));
        const event = keyEvent('Enter');
        expect(() => act(() => view.result.current.handleListboxKeyDown(event))).not.toThrow();
        expect(event.preventDefault).not.toHaveBeenCalled();
        expect(onToggleDataset).not.toHaveBeenCalled();
    });

    it('resets the active index to 0 when the list is emptied', () => {
        const { view } = setup(items);
        act(() => view.result.current.setActiveOptionIndex(2));
        view.rerender({ list: [] });
        expect(view.result.current.activeOptionIndex).toBe(0);
    });

    it.each(['Enter', ' ', 'Spacebar'])('toggles the active dataset with %j', (key) => {
        const { view, onToggleDataset } = setup(items);
        act(() => view.result.current.handleListboxKeyDown(keyEvent(key)));
        expect(onToggleDataset).toHaveBeenCalledWith(items[0].dataset);
    });

    it('does not toggle a disabled active item', () => {
        const { view, onToggleDataset } = setup([makeItem('a', true), makeItem('b')]);
        act(() => view.result.current.setActiveOptionIndex(0));
        act(() => view.result.current.handleListboxKeyDown(keyEvent('Enter')));
        expect(onToggleDataset).not.toHaveBeenCalled();
    });

    it('ignores keys from the info button and unrelated keys', () => {
        const { view, onToggleDataset } = setup(items);
        const button = document.createElement('button');
        button.setAttribute('data-role', 'dataset-info-button');
        const event = keyEvent('Enter', button);
        act(() => view.result.current.handleListboxKeyDown(event));
        expect(event.preventDefault).not.toHaveBeenCalled();
        const other = keyEvent('a');
        act(() => view.result.current.handleListboxKeyDown(other));
        expect(other.preventDefault).not.toHaveBeenCalled();
        expect(onToggleDataset).not.toHaveBeenCalled();
    });

    it('moves the active index off a disabled item or out of range when the list changes', () => {
        const { view } = setup(items);
        act(() => view.result.current.setActiveOptionIndex(2));
        view.rerender({ list: [makeItem('a')] });
        expect(view.result.current.activeOptionIndex).toBe(0);
        view.rerender({ list: [] });
        expect(view.result.current.activeOptionIndex).toBe(0);
    });

    it('never shows an out-of-range active index after the list shrinks', () => {
        const committedIndexes: number[] = [];
        const view = renderHook(
            ({ list }) => {
                const listbox = useDatasetViewerSidebarListbox(list, vi.fn());
                useEffect(() => {
                    committedIndexes.push(listbox.activeOptionIndex);
                });
                return listbox;
            },
            { initialProps: { list: items } }
        );
        act(() => view.result.current.setActiveOptionIndex(2));
        committedIndexes.length = 0;
        view.rerender({ list: [makeItem('a')] });
        expect(committedIndexes).toEqual([0]);
    });

    it('moves off the active item when it becomes disabled while the ids stay the same', () => {
        const { view } = setup(items);
        act(() => view.result.current.setActiveOptionIndex(2));
        view.rerender({ list: [makeItem('a'), makeItem('b', true), makeItem('c', true)] });
        expect(view.result.current.activeOptionIndex).toBe(0);
    });

    it('starts on the first enabled item when the first item is disabled', () => {
        const view = renderHook(() => useDatasetViewerSidebarListbox([makeItem('a', true), makeItem('b')], vi.fn()));
        expect(view.result.current.activeOptionIndex).toBe(1);
    });
});
