import { IDataset } from '@/domains/dataset/Dataset.model';
import { KeyboardEvent, useEffect, useRef, useState } from 'react';
import {
    clampActiveOptionIndex,
    DatasetSidebarItem,
    findFirstEnabledIndex,
    findLastEnabledIndex,
    findNextEnabledIndex,
} from './DatasetViewerSidebar.helpers';

export function useDatasetViewerSidebarListbox(
    selectedItems: DatasetSidebarItem[],
    onToggleDataset: (dataset: IDataset) => void
) {
    const [activeOptionIndex, setActiveOptionIndex] = useState(0);
    const itemsKey = selectedItems.map((item) => `${item.id}:${item.isSelectionDisabled}`).join('|');
    const [listedItemsKey, setListedItemsKey] = useState<string | null>(null);
    if (listedItemsKey !== itemsKey) {
        setListedItemsKey(itemsKey);
        setActiveOptionIndex((current) => (selectedItems.length ? clampActiveOptionIndex(selectedItems, current) : 0));
    }
    const optionRefs = useRef<Array<HTMLDivElement | null>>([]);

    useEffect(() => {
        if (selectedItems.length) optionRefs.current = optionRefs.current.slice(0, selectedItems.length);
    }, [selectedItems]);

    const focusOption = (index: number) => {
        const option = optionRefs.current[index];
        if (!option) return;
        option.focus();
        setActiveOptionIndex(index);
    };

    const handleListboxKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
        const currentItem = selectedItems[activeOptionIndex];
        if (!currentItem) return;

        const target = event.target as HTMLElement;
        if (target.closest('[data-role="dataset-info-button"]')) return;

        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            const nextIndex = findNextEnabledIndex(
                selectedItems,
                activeOptionIndex,
                event.key === 'ArrowDown' ? 1 : -1
            );
            if (nextIndex !== null) focusOption(nextIndex);
            return;
        }

        if (event.key === 'Home') {
            event.preventDefault();
            const firstEnabled = findFirstEnabledIndex(selectedItems);
            if (firstEnabled >= 0) focusOption(firstEnabled);
            return;
        }

        if (event.key === 'End') {
            event.preventDefault();
            const lastEnabled = findLastEnabledIndex(selectedItems);
            if (lastEnabled >= 0) focusOption(lastEnabled);
            return;
        }

        if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
            event.preventDefault();
            if (currentItem.isSelectionDisabled) return;
            onToggleDataset(currentItem.dataset);
        }
    };

    const setOptionRef = (index: number, node: HTMLDivElement | null) => {
        optionRefs.current[index] = node;
    };

    return { activeOptionIndex, setActiveOptionIndex, setOptionRef, handleListboxKeyDown };
}
