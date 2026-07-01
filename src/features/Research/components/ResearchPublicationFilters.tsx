import {
    Autocomplete,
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
import { IBrainlifeLiteProfile } from '@/hooks/userQueries';
import { IApp, IDataType } from '@/models/App.model';
import { X } from 'lucide-react';
import {
    IResearchPublicationFilters,
    ResearchPublicationSortBy,
} from '@/features/Research/hooks/useSearchPublications';
import ResearchPublicationAppFilter from '@/features/Research/components/ResearchPublicationAppFilter';
import ResearchPublicationAuthorFilter from '@/features/Research/components/ResearchPublicationAuthorFilter';
import ResearchPublicationDatatypeFilter from '@/features/Research/components/ResearchPublicationDatatypeFilter';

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
                p: 2,
                border: '1px solid',
                borderColor: 'divider',
                borderTop: '2px solid',
                borderTopColor: 'primary.light',
            }}
        >
            <Stack spacing={2.5}>
                <Stack spacing={2}>
                    <ResearchPublicationAuthorFilter
                        options={filterOptions.authors}
                        value={filters.authors}
                        isLoading={isLoadingAuthors}
                        onChange={(authors) => updateFilters({ authors })}
                    />

                    <ResearchPublicationDatatypeFilter
                        options={filterOptions.datatypes}
                        value={filters.datatypes}
                        isLoading={isLoadingDatatypes}
                        onChange={(datatypes) => updateFilters({ datatypes })}
                    />

                    <ResearchPublicationAppFilter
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
                </Stack>

                <Stack spacing={2}>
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

                    {hasActiveFilters && (
                        <Button size="small" color="inherit" startIcon={<X size={16} />} onClick={onClearFilters}>
                            Clear filters
                        </Button>
                    )}

                    <Typography variant="body2" color="text.secondary">
                        Showing {filteredCount} of {totalCount} publications
                    </Typography>
                </Stack>
            </Stack>
        </Paper>
    );
}

export default ResearchPublicationFilters;
