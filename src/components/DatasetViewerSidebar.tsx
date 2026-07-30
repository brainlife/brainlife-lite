import { IDatatypeVisualizerOption } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { normalizeDatatypeTagList } from '@/utils/Datatype.helpers';
import {
    Box,
    Checkbox,
    Collapse,
    IconButton,
    List,
    ListItem,
    ListItemButton,
    Paper,
    Skeleton,
    Tooltip,
    Typography,
} from '@mui/material';
import { Info, ImageOff } from 'lucide-react';
import { KeyboardEvent, memo, useEffect, useMemo, useRef, useState } from 'react';
import {
    getDatasetDetailRows,
    getDatasetId,
    getDatasetLabel,
    getDatasetThumbnail,
} from './DatasetViewerSidebar.helpers';

interface DatasetViewerSidebarProps {
    datasets: IDataset[];
    selectedDatasetIds: string[];
    onToggleDataset: (dataset: IDataset) => void;
    activeViewerOption: IDatatypeVisualizerOption | null;
    maxSelected: number;
    compact?: boolean;
    comparisonCodesByDatasetId?: Record<string, { index: number; color: string }>;
}

const SidebarThumbnail = memo(function SidebarThumbnail({
    dataset,
    activeViewerOption,
    compact = false,
}: {
    dataset: IDataset;
    activeViewerOption: IDatatypeVisualizerOption | null;
    compact?: boolean;
}) {
    const thumbSize = compact ? 44 : 56;
    const thumbnail = getDatasetThumbnail(dataset, activeViewerOption);
    const [isLoading, setIsLoading] = useState(Boolean(thumbnail));
    const [hasError, setHasError] = useState(false);

    if (!thumbnail || hasError) {
        return (
            <Box
                sx={{
                    width: thumbSize,
                    height: thumbSize,
                    borderRadius: 1,
                    bgcolor: 'action.hover',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                }}
                aria-hidden
            >
                <ImageOff size={20} />
            </Box>
        );
    }

    return (
        <Box
            sx={{
                width: thumbSize,
                height: thumbSize,
                borderRadius: 1,
                overflow: 'hidden',
                bgcolor: 'grey.100',
                position: 'relative',
                flexShrink: 0,
            }}
        >
            {isLoading && <Skeleton variant="rectangular" width={thumbSize} height={thumbSize} />}
            <Box
                component="img"
                src={thumbnail}
                alt={`${getDatasetLabel(dataset)} thumbnail`}
                sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: isLoading ? 'none' : 'block',
                }}
                onLoad={() => setIsLoading(false)}
                onError={() => {
                    setIsLoading(false);
                    setHasError(true);
                }}
            />
        </Box>
    );
});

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
    const [activeOptionIndex, setActiveOptionIndex] = useState(0);
    const optionRefs = useRef<Array<HTMLDivElement | null>>([]);

    const hasOnlyOne = datasets.length <= 1;
    const maxSelectionReached = selectedDatasetIds.length >= maxSelected;

    const datasetItems = useMemo(
        () =>
            datasets.map((dataset) => {
                const id = getDatasetId(dataset);
                const isSelected = selectedDatasetIds.includes(id);
                const isSelectionDisabled = !isSelected && selectedDatasetIds.length >= maxSelected;
                const tagsLabel = normalizeDatatypeTagList(dataset.datatype_tags).length
                    ? normalizeDatatypeTagList(dataset.datatype_tags).join(', ')
                    : 'No datatype tags';
                return {
                    id,
                    dataset,
                    label: getDatasetLabel(dataset),
                    details: getDatasetDetailRows(dataset),
                    comparisonCode: comparisonCodesByDatasetId?.[id],
                    isSelected,
                    isSelectionDisabled,
                    disableReason: isSelectionDisabled
                        ? `Maximum ${maxSelected} datasets selected. Deselect one to add this dataset.`
                        : '',
                    tagsLabel,
                };
            }),
        [comparisonCodesByDatasetId, datasets, maxSelected, selectedDatasetIds]
    );

    useEffect(() => {
        if (!datasetItems.length) {
            setActiveOptionIndex(0);
            return;
        }

        optionRefs.current = optionRefs.current.slice(0, datasetItems.length);
        setActiveOptionIndex((current) => {
            const clamped = Math.min(current, datasetItems.length - 1);
            if (!datasetItems[clamped]?.isSelectionDisabled) return clamped;
            const firstEnabled = datasetItems.findIndex((item) => !item.isSelectionDisabled);
            return firstEnabled >= 0 ? firstEnabled : clamped;
        });
    }, [datasetItems]);

    const focusOption = (index: number) => {
        const option = optionRefs.current[index];
        if (!option) return;
        option.focus();
        setActiveOptionIndex(index);
    };

    const findNextEnabledIndex = (startIndex: number, direction: 1 | -1) => {
        let index = startIndex + direction;
        while (index >= 0 && index < datasetItems.length) {
            if (!datasetItems[index].isSelectionDisabled) return index;
            index += direction;
        }
        return null;
    };

    const handleListboxKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
        const currentItem = datasetItems[activeOptionIndex];
        if (!currentItem) return;

        const target = event.target as HTMLElement;
        if (target.closest('[data-role="dataset-info-button"]')) return;

        if (event.key === 'ArrowDown') {
            event.preventDefault();
            const nextIndex = findNextEnabledIndex(activeOptionIndex, 1);
            if (nextIndex !== null) focusOption(nextIndex);
            return;
        }

        if (event.key === 'ArrowUp') {
            event.preventDefault();
            const nextIndex = findNextEnabledIndex(activeOptionIndex, -1);
            if (nextIndex !== null) focusOption(nextIndex);
            return;
        }

        if (event.key === 'Home') {
            event.preventDefault();
            const firstEnabled = datasetItems.findIndex((item) => !item.isSelectionDisabled);
            if (firstEnabled >= 0) focusOption(firstEnabled);
            return;
        }

        if (event.key === 'End') {
            event.preventDefault();
            for (let i = datasetItems.length - 1; i >= 0; i -= 1) {
                if (!datasetItems[i].isSelectionDisabled) {
                    focusOption(i);
                    break;
                }
            }
            return;
        }

        if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
            event.preventDefault();
            if (currentItem.isSelectionDisabled) return;
            onToggleDataset(currentItem.dataset);
        }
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
                overflowY: 'auto',
                p: 1,
                maxHeight: { xs: compact ? 200 : 240, md: 'none' },
            }}
        >
            <Typography variant="subtitle2" sx={{ px: 1, py: 0.5 }}>
                Compare related datasets
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ px: 1, pb: 1, display: 'block' }}>
                Select up to {maxSelected} datasets to view side-by-side. Compatible datasets share subject and
                datatype.
            </Typography>
            {maxSelectionReached && (
                <Typography variant="caption" color="warning.main" sx={{ px: 1, pb: 1, display: 'block' }}>
                    Max selected ({maxSelected}). Deselect one dataset to add another.
                </Typography>
            )}
            {hasOnlyOne && (
                <Typography variant="caption" color="text.secondary" sx={{ px: 1, pb: 1, display: 'block' }}>
                    This is the only compatible dataset available for this subject and datatype.
                </Typography>
            )}
            <List
                dense
                role="listbox"
                aria-label="Compare related datasets"
                aria-activedescendant={datasetItems[activeOptionIndex]?.id}
                onKeyDown={handleListboxKeyDown}
                sx={{ pt: 0 }}
            >
                {datasetItems.map((item, index) => {
                    const isExpanded = expandedDatasetId === item.id;

                    return (
                        <ListItem key={item.id} disablePadding sx={{ mb: compact ? 0.25 : 0.5, display: 'block' }}>
                            <ListItemButton
                                id={item.id}
                                ref={(node) => {
                                    optionRefs.current[index] = node;
                                }}
                                selected={item.isSelected}
                                role="option"
                                aria-selected={item.isSelected}
                                tabIndex={activeOptionIndex === index ? 0 : -1}
                                onFocus={() => setActiveOptionIndex(index)}
                                onClick={() => onToggleDataset(item.dataset)}
                                disabled={item.isSelectionDisabled}
                                title={item.disableReason || undefined}
                                sx={{
                                    borderRadius: 1,
                                    alignItems: 'flex-start',
                                    '&.Mui-focusVisible': {
                                        outline: '2px solid',
                                        outlineColor: 'primary.main',
                                        outlineOffset: 1,
                                    },
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, width: '100%' }}>
                                    <Checkbox
                                        checked={item.isSelected}
                                        size="small"
                                        disableRipple
                                        tabIndex={-1}
                                        inputProps={{
                                            'aria-label': `Select ${item.label} for comparison`,
                                        }}
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            onToggleDataset(item.dataset);
                                        }}
                                        disabled={item.isSelectionDisabled}
                                        title={item.disableReason || undefined}
                                        sx={{
                                            mt: 1,
                                            mr: 0.25,
                                            '&.Mui-disabled': {
                                                opacity: 0.55,
                                            },
                                        }}
                                    />
                                    <SidebarThumbnail
                                        dataset={item.dataset}
                                        activeViewerOption={activeViewerOption}
                                        compact={compact}
                                    />
                                    <Box
                                        sx={{
                                            minWidth: 0,
                                            flexGrow: 1,
                                            display: 'flex',
                                            alignItems: 'flex-start',
                                            gap: 0.5,
                                        }}
                                    >
                                        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0 }}>
                                                {item.comparisonCode ? (
                                                    <Tooltip title={`Dataset code ${item.comparisonCode.index}`}>
                                                        <Box
                                                            component="span"
                                                            sx={{
                                                                minWidth: 18,
                                                                height: 18,
                                                                px: 0.25,
                                                                borderRadius: 999,
                                                                bgcolor: item.comparisonCode.color,
                                                                color: '#fff',
                                                                fontSize: '0.68rem',
                                                                fontWeight: 700,
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                flexShrink: 0,
                                                            }}
                                                            aria-hidden
                                                        >
                                                            {item.comparisonCode.index}
                                                        </Box>
                                                    </Tooltip>
                                                ) : null}
                                                <Tooltip title={item.label}>
                                                    <Typography
                                                        variant="body2"
                                                        noWrap
                                                        sx={{ fontWeight: item.isSelected ? 600 : 500 }}
                                                    >
                                                        {item.label}
                                                    </Typography>
                                                </Tooltip>
                                            </Box>
                                            <Tooltip title={item.tagsLabel}>
                                                <Typography
                                                    variant="caption"
                                                    color="text.secondary"
                                                    sx={{
                                                        display: '-webkit-box',
                                                        WebkitLineClamp: 2,
                                                        WebkitBoxOrient: 'vertical',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        overflowWrap: 'anywhere',
                                                        maxWidth: '100%',
                                                    }}
                                                >
                                                    {item.tagsLabel}
                                                </Typography>
                                            </Tooltip>
                                        </Box>
                                        <IconButton
                                            size="small"
                                            data-role="dataset-info-button"
                                            aria-label={`Show details for ${item.label}`}
                                            onClick={(event) => {
                                                event.stopPropagation();
                                                setExpandedDatasetId((prev) => (prev === item.id ? null : item.id));
                                            }}
                                            sx={{ mt: -0.5, mr: -0.5, flexShrink: 0 }}
                                        >
                                            <Info size={14} />
                                        </IconButton>
                                    </Box>
                                </Box>
                            </ListItemButton>
                            <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                                <Paper
                                    variant="outlined"
                                    sx={{
                                        mt: 0.5,
                                        mb: 1,
                                        p: 1,
                                        mx: 1,
                                        bgcolor: 'background.default',
                                    }}
                                >
                                    {item.details.map((detail) => (
                                        <Typography key={detail.label} variant="caption" sx={{ display: 'block' }}>
                                            <Box component="span" sx={{ color: 'text.secondary' }}>
                                                {detail.label}:
                                            </Box>
                                            <Box component="span" sx={{ ml: 0.5, overflowWrap: 'anywhere' }}>
                                                {detail.value}
                                            </Box>
                                        </Typography>
                                    ))}
                                </Paper>
                            </Collapse>
                        </ListItem>
                    );
                })}
            </List>
        </Box>
    );
}
