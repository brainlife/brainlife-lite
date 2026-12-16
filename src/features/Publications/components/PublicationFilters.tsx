import InputDebounced from '@/ui/InputDebounced';
import SortBy, { SortByOption } from '@/ui/SortBy';
import AppSelector from '@/domains/app/AppSelector';
import DatatypeSelector from '@/domains/datatype/DatatypeSelector';
import UsersSelector from '@/domains/user/UsersSelector';
import { IPublicationFilters, PublicationSortBy } from '@/features/Publications/hooks/useSearchPublications';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { IApp } from '@/domains/app/App.model';
import { Autocomplete, Box, Button, InputAdornment, Stack, TextField } from '@mui/material';
import { ArrowDownAZ, Calendar, Search, X } from 'lucide-react';

const SORT_OPTIONS: SortByOption<PublicationSortBy>[] = [
    { value: 'date', label: 'Newest', icon: <Calendar size={14} /> },
    { value: 'alphabetical', label: 'A–Z', icon: <ArrowDownAZ size={14} /> },
];

type PublicationFilterOptions = {
    datatypes: IDataType[];
    apps: IApp[];
    tags: string[];
};

function PublicationFilters({
    filters,
    filterOptions,
    authorIds,
    isLoadingAuthors = false,
    isLoadingDatatypes = false,
    isLoadingApps = false,
    onFiltersChange,
    onClearFilters,
}: {
    filters: IPublicationFilters;
    filterOptions: PublicationFilterOptions;
    authorIds: string[];
    isLoadingAuthors?: boolean;
    isLoadingDatatypes?: boolean;
    isLoadingApps?: boolean;
    onFiltersChange: (filters: IPublicationFilters) => void;
    onClearFilters: () => void;
}) {
    const updateFilters = (partialFilters: Partial<IPublicationFilters>) => {
        onFiltersChange({ ...filters, ...partialFilters });
    };

    const hasActiveFilters =
        filters.authors.length > 0 ||
        filters.datatypes.length > 0 ||
        filters.apps.length > 0 ||
        filters.tags.length > 0;

    return (
        <Stack spacing={1.25}>
            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" alignItems="stretch">
                <InputDebounced
                    size="small"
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

export default PublicationFilters;
