import InputDebounced from '@/components/InputDebounced';
import SortBy, { SortByOption } from '@/components/SortBy';
import AppSelector from '@/components/selectors/AppSelector';
import DatatypeSelector from '@/components/selectors/DatatypeSelector';
import UsersSelector from '@/components/selectors/UsersSelector';
import {
    IResearchPublicationFilters,
    ResearchPublicationSortBy,
} from '@/features/Publications/hooks/useSearchPublications';
import { IApp, IDataType } from '@/models/App.model';
import { Autocomplete, Box, Button, InputAdornment, Stack, TextField } from '@mui/material';
import { ArrowDownAZ, Calendar, Search, X } from 'lucide-react';

const SORT_OPTIONS: SortByOption<ResearchPublicationSortBy>[] = [
    { value: 'date', label: 'Newest', icon: <Calendar size={14} /> },
    { value: 'alphabetical', label: 'A–Z', icon: <ArrowDownAZ size={14} /> },
];

type ResearchPublicationFilterOptions = {
    datatypes: IDataType[];
    apps: IApp[];
    tags: string[];
};

function ResearchPublicationFilters({
    filters,
    filterOptions,
    authorIds,
    isLoadingAuthors = false,
    isLoadingDatatypes = false,
    isLoadingApps = false,
    onFiltersChange,
    onClearFilters,
}: {
    filters: IResearchPublicationFilters;
    filterOptions: ResearchPublicationFilterOptions;
    authorIds: string[];
    isLoadingAuthors?: boolean;
    isLoadingDatatypes?: boolean;
    isLoadingApps?: boolean;
    onFiltersChange: (filters: IResearchPublicationFilters) => void;
    onClearFilters: () => void;
}) {
    const updateFilters = (partialFilters: Partial<IResearchPublicationFilters>) => {
        onFiltersChange({ ...filters, ...partialFilters });
    };

    const hasActiveFilters =
        filters.authors.length > 0 ||
        filters.datatypes.length > 0 ||
        filters.apps.length > 0 ||
        filters.tags.length > 0;

    return (
        <Stack spacing={1.25}>
            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" alignItems="center">
                <InputDebounced
                    size="medium"
                    debounceMs={250}
                    value={filters.titleSearch}
                    onDebouncedChange={(titleSearch) => updateFilters({ titleSearch })}
                    placeholder="Search by title or description..."
                    sx={{ flex: '1 1 220px', minWidth: 180 }}
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search size={16} />
                                </InputAdornment>
                            ),
                        },
                    }}
                />

                <SortBy
                    value={filters.sortBy}
                    options={SORT_OPTIONS}
                    onChange={(sortBy) => updateFilters({ sortBy })}
                />
            </Stack>

            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                        xs: '1fr',
                        sm: '1fr 1fr',
                        md: 'repeat(4, minmax(0, 1fr))',
                    },
                    gap: 1,
                    alignItems: 'start',
                }}
            >
                <UsersSelector
                    size="small"
                    limitTags={1}
                    placeholder="Authors"
                    selectedUsers={filters.authors}
                    userIds={authorIds}
                    isLoading={isLoadingAuthors}
                    filterSelectedOptions={false}
                    onSelectedUsersChange={(authors) => updateFilters({ authors })}
                />
                <Autocomplete
                    multiple
                    size="small"
                    limitTags={1}
                    options={filterOptions.tags}
                    value={filters.tags}
                    onChange={(_, tags) => updateFilters({ tags })}
                    renderInput={(params) => <TextField {...params} label="Tags" placeholder="Filter..." />}
                />
                <DatatypeSelector
                    size="small"
                    limitTags={1}
                    options={filterOptions.datatypes}
                    value={filters.datatypes}
                    isLoading={isLoadingDatatypes}
                    onChange={(datatypes) => updateFilters({ datatypes })}
                />
                <AppSelector
                    size="small"
                    limitTags={1}
                    options={filterOptions.apps}
                    value={filters.apps}
                    isLoading={isLoadingApps}
                    onChange={(apps) => updateFilters({ apps })}
                />
            </Box>

            {hasActiveFilters && (
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button
                        size="small"
                        color="inherit"
                        startIcon={<X size={14} />}
                        onClick={onClearFilters}
                        sx={{ flexShrink: 0, color: 'text.secondary' }}
                    >
                        Clear filters
                    </Button>
                </Box>
            )}
        </Stack>
    );
}

export default ResearchPublicationFilters;
