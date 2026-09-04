import AppSelector from '@/components/selectors/AppSelector';
import DatatypeSelector from '@/components/selectors/DatatypeSelector';
import UserSelector from '@/components/selectors/UserSelector';
import {
    IResearchPublicationFilters,
    ResearchPublicationSortBy,
} from '@/features/Research/hooks/useSearchPublications';
import { IBrainlifeLiteProfile } from '@/hooks/userQueries';
import { IApp, IDataType } from '@/models/App.model';
import {
    Autocomplete,
    Box,
    Button,
    FormControl,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { X } from 'lucide-react';

type ResearchPublicationFilterOptions = {
    authors: IBrainlifeLiteProfile[];
    datatypes: IDataType[];
    apps: IApp[];
    tags: string[];
};

function ResearchPublicationFilters({
    filters,
    filterOptions,
    isLoadingAuthors = false,
    isLoadingDatatypes = false,
    isLoadingApps = false,
    filteredCount,
    totalCount,
    onFiltersChange,
    onClearFilters,
}: {
    filters: IResearchPublicationFilters;
    filterOptions: ResearchPublicationFilterOptions;
    isLoadingAuthors?: boolean;
    isLoadingDatatypes?: boolean;
    isLoadingApps?: boolean;
    filteredCount: number;
    totalCount: number;
    onFiltersChange: (filters: IResearchPublicationFilters) => void;
    onClearFilters: () => void;
}) {
    const updateFilters = (partialFilters: Partial<IResearchPublicationFilters>) => {
        onFiltersChange({ ...filters, ...partialFilters });
    };

    const hasActiveFilters =
        filters.titleSearch.trim().length > 0 ||
        filters.authors.length > 0 ||
        filters.datatypes.length > 0 ||
        filters.apps.length > 0 ||
        filters.tags.length > 0;

    return (
        <Paper
            elevation={0}
            sx={{
                display: 'flex',
                flexDirection: 'column',
                maxHeight: { md: 'calc(100vh - 32px)' },
                border: '1px solid',
                borderColor: 'divider',
                borderTop: '2px solid',
                borderTopColor: 'primary.light',
                overflow: 'hidden',
            }}
        >
            <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: 2 }}>
                <Stack spacing={2}>
                    <UserSelector
                        label="Authors"
                        options={filterOptions.authors}
                        value={filters.authors}
                        isLoading={isLoadingAuthors}
                        onChange={(authors) => updateFilters({ authors })}
                    />

                    <DatatypeSelector
                        options={filterOptions.datatypes}
                        value={filters.datatypes}
                        isLoading={isLoadingDatatypes}
                        onChange={(datatypes) => updateFilters({ datatypes })}
                    />

                    <AppSelector
                        options={filterOptions.apps}
                        value={filters.apps}
                        isLoading={isLoadingApps}
                        onChange={(apps) => updateFilters({ apps })}
                    />

                    <Autocomplete
                        multiple
                        size="medium"
                        options={filterOptions.tags}
                        value={filters.tags}
                        onChange={(_, tags) => updateFilters({ tags })}
                        renderInput={(params) => <TextField {...params} label="Tags" placeholder="Filter..." />}
                    />

                    <FormControl size="medium" fullWidth>
                        <InputLabel id="research-publication-sort-label">Sort by</InputLabel>
                        <Select
                            labelId="research-publication-sort-label"
                            label="Sort by"
                            value={filters.sortBy}
                            onChange={(event) =>
                                updateFilters({ sortBy: event.target.value as ResearchPublicationSortBy })
                            }
                        >
                            <MenuItem value="date">Date (newest first)</MenuItem>
                            <MenuItem value="alphabetical">Alphabetical (A–Z)</MenuItem>
                        </Select>
                    </FormControl>
                </Stack>
            </Box>

            <Stack
                spacing={2}
                sx={{
                    flexShrink: 0,
                    px: 2,
                    py: 2,
                    borderTop: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                }}
            >
                {hasActiveFilters && (
                    <Button size="small" color="inherit" startIcon={<X size={16} />} onClick={onClearFilters}>
                        Clear filters
                    </Button>
                )}

                <Typography variant="body2" color="text.secondary">
                    Showing {filteredCount} of {totalCount} publications
                </Typography>
            </Stack>
        </Paper>
    );
}

export default ResearchPublicationFilters;
