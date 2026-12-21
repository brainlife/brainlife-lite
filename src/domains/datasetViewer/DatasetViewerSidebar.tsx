import { IDatatypeVisualizerOption } from '@/domains/datatype/Datatype.model';
import { IDataset } from '@/domains/dataset/Dataset.model';
import { Box, List, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import { buildDatasetSidebarItems, filterAvailableDatasetItems } from './DatasetViewerSidebar.helpers';
import DatasetViewerSidebarAddDataset from './DatasetViewerSidebarAddDataset';
import DatasetViewerSidebarItem from './DatasetViewerSidebarItem';
import { useDatasetViewerSidebarListbox } from './useDatasetViewerSidebarListbox';

interface DatasetViewerSidebarProps {
    datasets: IDataset[];
    selectedDatasetIds: string[];
    onToggleDataset: (dataset: IDataset) => void;
    activeViewerOption: IDatatypeVisualizerOption | null;
    maxSelected: number;
    compact?: boolean;
    comparisonCodesByDatasetId?: Record<string, { index: number; color: string }>;
}

export default function DatasetViewerSidebar({
    datasets,
    selectedDatasetIds,
    onToggleDataset,
    activeViewerOption,
    maxSelected,
    compact = false,
    comparisonCodesByDatasetId,
}: DatasetViewerSidebarProps) {
    const [expandedDatasetId, setExpandedDatasetId] = useState<string | null>(null);
    const [addDatasetOpen, setAddDatasetOpen] = useState(false);
    const [datasetSearch, setDatasetSearch] = useState('');

    const maxSelectionReached = selectedDatasetIds.length >= maxSelected;
    const closedMaxHeight = compact ? 200 : 240;

    const datasetItems = useMemo(
        () => buildDatasetSidebarItems(datasets, selectedDatasetIds, maxSelected, comparisonCodesByDatasetId),
        [comparisonCodesByDatasetId, datasets, maxSelected, selectedDatasetIds]
    );
    const selectedItems = useMemo(() => datasetItems.filter((item) => item.isSelected), [datasetItems]);
    const availableItems = filterAvailableDatasetItems(datasetItems, datasetSearch);
    const { activeOptionIndex, setActiveOptionIndex, setOptionRef, handleListboxKeyDown } =
        useDatasetViewerSidebarListbox(selectedItems, onToggleDataset);

    const handleDetailsToggle = (datasetId: string) =>
        setExpandedDatasetId((previous) => (previous === datasetId ? null : datasetId));

    const handleDatasetAdd = (dataset: IDataset) => {
        onToggleDataset(dataset);
        if (selectedDatasetIds.length + 1 >= maxSelected) setAddDatasetOpen(false);
    };

    return (
        <Box
            sx={{
                width: { xs: '100%', md: compact ? 220 : 260 },
                minWidth: { md: compact ? 200 : 240 },
                maxWidth: { md: compact ? 240 : 280 },
                borderRight: { xs: 'none', md: 1 },
                borderBottom: { xs: 1, md: 'none' },
                borderColor: 'divider',
                overflow: 'hidden',
                p: 1,
                height: { md: '100%' },
                maxHeight: { xs: addDatasetOpen ? '70vh' : closedMaxHeight, md: 'none' },
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            <Typography variant="subtitle2" sx={{ px: 1, py: 0.5 }}>
                Compare related datasets
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ px: 1, pb: 1, display: 'block' }}>
                Select up to {maxSelected} datasets with the same datatype.
            </Typography>
            {maxSelectionReached && (
                <Typography variant="caption" color="warning.main" sx={{ px: 1, pb: 1, display: 'block' }}>
                    Max selected ({maxSelected}). Deselect one dataset to add another.
                </Typography>
            )}
            <List
                dense
                role="listbox"
                aria-label="Compare related datasets"
                aria-activedescendant={selectedItems[activeOptionIndex]?.id}
                onKeyDown={handleListboxKeyDown}
                sx={{ pt: 0, flexShrink: 0, maxHeight: '45%', overflowY: 'auto' }}
            >
                {selectedItems.map((item, index) => (
                    <DatasetViewerSidebarItem
                        key={item.id}
                        item={item}
                        index={index}
                        compact={compact}
                        isExpanded={expandedDatasetId === item.id}
                        isActive={activeOptionIndex === index}
                        activeViewerOption={activeViewerOption}
                        setOptionRef={setOptionRef}
                        onOptionFocus={setActiveOptionIndex}
                        onToggleDataset={onToggleDataset}
                        onDetailsToggle={handleDetailsToggle}
                    />
                ))}
            </List>
            <DatasetViewerSidebarAddDataset
                availableItems={availableItems}
                isOpen={addDatasetOpen}
                maxSelectionReached={maxSelectionReached}
                datasetSearch={datasetSearch}
                onOpenToggle={() => setAddDatasetOpen((current) => !current)}
                onSearchChange={setDatasetSearch}
                onDatasetAdd={handleDatasetAdd}
            />
        </Box>
    );
}
