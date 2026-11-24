import {
    Autocomplete,
    Box,
    Button,
    IconButton,
    InputAdornment,
    Popover,
    Stack,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
    Tooltip,
    Typography,
} from '@mui/material';
import { CircleHelp, Database, Search, X } from 'lucide-react';
import { useState } from 'react';
import { PublicDataset, PublicDatasetSource, SOURCE_LABELS } from '../hooks/useGetPublicDatasets';
import { SOURCE_ICONS } from '../sourceIcons';

const PUBLIC_DATASET_SOURCE_FILTERS = ['all', ...(Object.keys(SOURCE_LABELS) as PublicDatasetSource[])] as const;
type PublicDatasetSourceFilter = (typeof PUBLIC_DATASET_SOURCE_FILTERS)[number];

function PublicDatasetsAggregateFilters({
    searchTerm,
    sourceFilter,
    datatypeFilter,
    availableDatatypes,
    matchingDatasets,
    loadingSources,
    failedSources,
    isLoading,
    isError,
    hasPartialError,
    hasActiveFilters,
    onSearchChange,
    onDatatypeChange,
    onSourceChange,
    onClearFilters,
}: {
    searchTerm: string;
    sourceFilter: PublicDatasetSourceFilter;
    datatypeFilter: string;
    availableDatatypes: string[];
    matchingDatasets: PublicDataset[];
    loadingSources: PublicDatasetSource[];
    failedSources: PublicDatasetSource[];
    isLoading: boolean;
    isError: boolean;
    hasPartialError: boolean;
    hasActiveFilters: boolean;
    onSearchChange: (value: string) => void;
    onDatatypeChange: (value: string | null) => void;
    onSourceChange: (source: PublicDatasetSourceFilter) => void;
    onClearFilters: () => void;
}) {
    const [helpAnchor, setHelpAnchor] = useState<HTMLElement | null>(null);

    return (
        <Stack spacing={1.25}>
            <TextField
                fullWidth
                size="medium"
                value={searchTerm}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="Search datasets…"
                slotProps={{
                    htmlInput: { 'aria-label': 'Search public datasets' },
                    input: {
                        startAdornment: (
                            <InputAdornment position="start">
                                <Search size={16} />
                            </InputAdornment>
                        ),
                        endAdornment: (
                            <InputAdornment position="end">
                                {searchTerm && (
                                    <IconButton aria-label="Clear search" onClick={() => onSearchChange('')} edge="end">
                                        <X size={16} />
                                    </IconButton>
                                )}
                                <Tooltip title="Search help">
                                    <IconButton
                                        aria-label="Search help"
                                        aria-haspopup="dialog"
                                        aria-expanded={Boolean(helpAnchor)}
                                        aria-controls={helpAnchor ? 'dataset-search-help' : undefined}
                                        onClick={(event) => setHelpAnchor(event.currentTarget)}
                                        edge="end"
                                    >
                                        <CircleHelp size={16} />
                                    </IconButton>
                                </Tooltip>
                            </InputAdornment>
                        ),
                    },
                }}
            />
            <Popover
                id="dataset-search-help"
                open={Boolean(helpAnchor)}
                anchorEl={helpAnchor}
                onClose={() => setHelpAnchor(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Box role="dialog" aria-label="Search help" sx={{ p: 2.5, maxWidth: 360 }}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Search tips
                        </Typography>
                        <IconButton size="small" aria-label="Close search help" onClick={() => setHelpAnchor(null)}>
                            <X size={18} />
                        </IconButton>
                    </Stack>
                    <Typography variant="body2">
                        Search titles, IDs, library paths, source names, and reported datatypes. Author names are
                        available for the Dataset Library and OpenNeuro; DANDI and EMBER include contact names. BossDB
                        descriptions are searchable too.
                    </Typography>
                </Box>
            </Popover>
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    flexWrap: 'wrap',
                }}
            >
                <ToggleButtonGroup
                    exclusive
                    size="small"
                    value={sourceFilter}
                    onChange={(_, value: PublicDatasetSourceFilter | null) => {
                        if (value) onSourceChange(value);
                    }}
                    aria-label="Filter by source"
                    sx={{
                        flex: '0 1 auto',
                        width: 'fit-content',
                        maxWidth: { sm: 'calc(100% - 228px)' },
                        flexWrap: 'wrap',
                        '& .MuiToggleButton-root': {
                            textTransform: 'none',
                            px: 1.25,
                            py: 0.25,
                            typography: 'body2',
                            gap: 0.5,
                            borderColor: 'divider',
                            color: 'text.secondary',
                            '&.Mui-selected': {
                                bgcolor: 'action.selected',
                                fontWeight: 600,
                                '&:hover': { bgcolor: 'action.selected' },
                            },
                        },
                    }}
                >
                    {PUBLIC_DATASET_SOURCE_FILTERS.map((source) => {
                        const label = source === 'all' ? 'All sources' : SOURCE_LABELS[source];
                        const count =
                            source === 'all'
                                ? matchingDatasets.length
                                : matchingDatasets.filter((dataset) => dataset.source === source).length;
                        const loading = source === 'all' ? isLoading : loadingSources.includes(source);
                        const failed = source === 'all' ? isError : failedSources.includes(source);
                        const countLabel = failed
                            ? 'Unavailable'
                            : loading
                              ? '…'
                              : `${count.toLocaleString()}${source === 'all' && hasPartialError ? ' available' : ''}`;
                        return (
                            <ToggleButton
                                key={source}
                                value={source}
                                title={
                                    hasActiveFilters
                                        ? 'Datasets matching the search and datatype filters'
                                        : 'Total public datasets'
                                }
                            >
                                {source === 'all' ? (
                                    <Database size={14} />
                                ) : (
                                    <Box
                                        component="img"
                                        src={SOURCE_ICONS[source]}
                                        alt=""
                                        sx={{ width: 16, height: 16, objectFit: 'contain' }}
                                    />
                                )}
                                {label} {countLabel}
                            </ToggleButton>
                        );
                    })}
                </ToggleButtonGroup>
                <Autocomplete
                    size="small"
                    options={availableDatatypes}
                    value={datatypeFilter === 'all' ? null : datatypeFilter}
                    onChange={(_, value) => onDatatypeChange(value)}
                    clearText="Clear datatype"
                    clearOnEscape
                    openText="Choose datatype"
                    noOptionsText="No matching datatypes"
                    sx={{ width: { xs: '100%', sm: 220 }, flexShrink: 0 }}
                    renderInput={(inputParams) => (
                        <TextField {...inputParams} label="Datatype" placeholder="Filter..." />
                    )}
                />
                {hasActiveFilters && (
                    <Button
                        size="small"
                        color="inherit"
                        startIcon={<X size={14} />}
                        onClick={onClearFilters}
                        sx={{ ml: 'auto', flexShrink: 0, color: 'text.secondary' }}
                    >
                        Clear filters
                    </Button>
                )}
            </Box>
            {datatypeFilter !== 'all' && (
                <Typography variant="caption" color="text.secondary">
                    Only datasets with a reported matching datatype are included. Some sources do not provide datatype
                    metadata.
                </Typography>
            )}
        </Stack>
    );
}

export default PublicDatasetsAggregateFilters;
