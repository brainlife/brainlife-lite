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
import { memo, useMemo, useState } from 'react';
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
}

const SidebarThumbnail = memo(function SidebarThumbnail({
    dataset,
    activeViewerOption,
}: {
    dataset: IDataset;
    activeViewerOption: IDatatypeVisualizerOption | null;
}) {
    const thumbnail = getDatasetThumbnail(dataset, activeViewerOption);
    const [isLoading, setIsLoading] = useState(Boolean(thumbnail));
    const [hasError, setHasError] = useState(false);

    if (!thumbnail || hasError) {
        return (
            <Box
                sx={{
                    width: 56,
                    height: 56,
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
                width: 56,
                height: 56,
                borderRadius: 1,
                overflow: 'hidden',
                bgcolor: 'grey.100',
                position: 'relative',
                flexShrink: 0,
            }}
        >
            {isLoading && <Skeleton variant="rectangular" width={56} height={56} />}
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
}: DatasetViewerSidebarProps) {
    const [expandedDatasetId, setExpandedDatasetId] = useState<string | null>(null);

    const hasOnlyOne = datasets.length <= 1;

    const datasetItems = useMemo(
        () =>
            datasets.map((dataset) => {
                const id = getDatasetId(dataset);
                return {
                    id,
                    dataset,
                    label: getDatasetLabel(dataset),
                    details: getDatasetDetailRows(dataset),
                };
            }),
        [datasets]
    );

    return (
        <Box
            sx={{
                width: { xs: '100%', md: 260 },
                minWidth: { md: 240 },
                maxWidth: { md: 280 },
                borderRight: { xs: 'none', md: 1 },
                borderBottom: { xs: 1, md: 'none' },
                borderColor: 'divider',
                overflowY: 'auto',
                p: 1,
                maxHeight: { xs: 240, md: 'none' },
            }}
        >
            <Typography variant="subtitle2" sx={{ px: 1, py: 0.5 }}>
                Visualize similar datasets (same subject/same datatype)
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ px: 1, pb: 1, display: 'block' }}>
                Select up to {maxSelected} datasets to compare side-by-side.
            </Typography>
            {hasOnlyOne && (
                <Typography variant="caption" color="text.secondary" sx={{ px: 1, pb: 1, display: 'block' }}>
                    No other datasets are available for this subject and datatype. Datatype tags may differ.
                </Typography>
            )}
            <List
                dense
                role="listbox"
                aria-label="Visualize similar datasets (same subject/same datatype)"
                sx={{ pt: 0 }}
            >
                {datasetItems.map((item) => {
                    const isSelected = selectedDatasetIds.includes(item.id);
                    const isSelectionDisabled = !isSelected && selectedDatasetIds.length >= maxSelected;
                    const isExpanded = expandedDatasetId === item.id;
                    const tagsLabel = normalizeDatatypeTagList(item.dataset.datatype_tags).length
                        ? normalizeDatatypeTagList(item.dataset.datatype_tags).join(', ')
                        : 'No datatype tags';

                    return (
                        <ListItem key={item.id} disablePadding sx={{ mb: 0.5, display: 'block' }}>
                            <ListItemButton
                                selected={isSelected}
                                role="option"
                                aria-selected={isSelected}
                                onClick={() => onToggleDataset(item.dataset)}
                                disabled={isSelectionDisabled}
                                sx={{
                                    borderRadius: 1,
                                    alignItems: 'flex-start',
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, width: '100%' }}>
                                    <Checkbox
                                        checked={isSelected}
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
                                        disabled={isSelectionDisabled}
                                        sx={{ mt: 1, mr: 0.25 }}
                                    />
                                    <SidebarThumbnail dataset={item.dataset} activeViewerOption={activeViewerOption} />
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
                                            <Tooltip title={item.label}>
                                                <Typography
                                                    variant="body2"
                                                    noWrap
                                                    sx={{ fontWeight: isSelected ? 600 : 500 }}
                                                >
                                                    {item.label}
                                                </Typography>
                                            </Tooltip>
                                            <Tooltip title={tagsLabel}>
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
                                                    {tagsLabel}
                                                </Typography>
                                            </Tooltip>
                                        </Box>
                                        <IconButton
                                            size="small"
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
