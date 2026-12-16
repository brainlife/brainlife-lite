import { IDataset } from '@/domains/dataset/Dataset.model';
import { IDatatypeVisualizerOption } from '@/domains/datatype/Datatype.model';
import {
    Box,
    Checkbox,
    Collapse,
    IconButton,
    ListItem,
    ListItemButton,
    Paper,
    Tooltip,
    Typography,
} from '@mui/material';
import { Info } from 'lucide-react';
import { DatasetSidebarItem } from './DatasetViewerSidebar.helpers';
import DatasetViewerSidebarThumbnail from './DatasetViewerSidebarThumbnail';

interface DatasetViewerSidebarItemProps {
    item: DatasetSidebarItem;
    index: number;
    compact: boolean;
    isExpanded: boolean;
    isActive: boolean;
    activeViewerOption: IDatatypeVisualizerOption | null;
    setOptionRef: (index: number, node: HTMLDivElement | null) => void;
    onOptionFocus: (index: number) => void;
    onToggleDataset: (dataset: IDataset) => void;
    onDetailsToggle: (datasetId: string) => void;
}

export default function DatasetViewerSidebarItem({
    item,
    index,
    compact,
    isExpanded,
    isActive,
    activeViewerOption,
    setOptionRef,
    onOptionFocus,
    onToggleDataset,
    onDetailsToggle,
}: DatasetViewerSidebarItemProps) {
    return (
        <ListItem key={item.id} disablePadding sx={{ mb: compact ? 0.25 : 0.5, display: 'block' }}>
            <ListItemButton
                id={item.id}
                ref={(node) => setOptionRef(index, node)}
                selected={item.isSelected}
                role="option"
                aria-selected={item.isSelected}
                tabIndex={isActive ? 0 : -1}
                onFocus={() => onOptionFocus(index)}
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
                    <DatasetViewerSidebarThumbnail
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
                                    <Typography variant="body2" noWrap sx={{ fontWeight: item.isSelected ? 600 : 500 }}>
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
                                onDetailsToggle(item.id);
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
}
