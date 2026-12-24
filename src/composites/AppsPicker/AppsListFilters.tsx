import InputDebounced from '@/ui/InputDebounced';
import DatatypeSelector from '@/domains/datatype/DatatypeSelector';
import {
    Autocomplete,
    Box,
    Button,
    Checkbox,
    FormControlLabel,
    InputAdornment,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { Search, X } from 'lucide-react';
import { ReactNode } from 'react';
import { AppFilterOptions, IMyAppsFilters } from '@/domains/app/useAppsFilter';

function StringMultiFilter({
    label,
    options,
    value,
    onChange,
}: {
    label: string;
    options: string[];
    value: string[];
    onChange: (value: string[]) => void;
}) {
    return (
        <Autocomplete
            multiple
            size="small"
            limitTags={1}
            options={options}
            value={value}
            onChange={(_, nextValue) => onChange(nextValue)}
            renderInput={(params) => <TextField {...params} label={label} placeholder="Filter..." />}
        />
    );
}

function AppsListFilters({
    filters,
    filterOptions,
    isLoadingDatatypes = false,
    extraCheckboxControls,
    onFiltersChange,
    onClearFilters,
}: {
    filters: IMyAppsFilters;
    filterOptions: AppFilterOptions;
    isLoadingDatatypes?: boolean;
    extraCheckboxControls?: ReactNode;
    onFiltersChange: (filters: IMyAppsFilters) => void;
    onClearFilters: () => void;
}) {
    const updateFilters = (partialFilters: Partial<IMyAppsFilters>) => {
        onFiltersChange({ ...filters, ...partialFilters });
    };

    const hasActiveFilters =
        filters.types.length > 0 ||
        filters.tags.length > 0 ||
        filters.datatypes.length > 0 ||
        filters.githubs.length > 0 ||
        filters.showDeprecated;

    return (
        <Stack spacing={1}>
            <InputDebounced
                fullWidth
                size="small"
                debounceMs={250}
                value={filters.search}
                onDebouncedChange={(search) => updateFilters({ search })}
                placeholder="Search by name, description, GitHub repository or DOI..."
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
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                        xs: '1fr',
                        sm: 'repeat(3, minmax(0, 1fr))',
                    },
                    gap: 1,
                    alignItems: 'start',
                }}
            >
                <StringMultiFilter
                    label="Type"
                    options={filterOptions.types}
                    value={filters.types}
                    onChange={(types) => updateFilters({ types })}
                />
                <StringMultiFilter
                    label="GitHub"
                    options={filterOptions.githubs}
                    value={filters.githubs}
                    onChange={(githubs) => updateFilters({ githubs })}
                />
                <StringMultiFilter
                    label="Tags"
                    options={filterOptions.tags}
                    value={filters.tags}
                    onChange={(tags) => updateFilters({ tags })}
                />
                <DatatypeSelector
                    size="small"
                    limitTags={1}
                    label="Datatypes"
                    options={filterOptions.datatypes}
                    value={filters.datatypes}
                    isLoading={isLoadingDatatypes}
                    onChange={(datatypes) => updateFilters({ datatypes })}
                />
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                <Stack direction="row" spacing={2} useFlexGap flexWrap="wrap" alignItems="center">
                    <FormControlLabel
                        sx={{ m: 0 }}
                        control={
                            <Checkbox
                                size="small"
                                checked={filters.showDeprecated}
                                onChange={(event) => updateFilters({ showDeprecated: event.target.checked })}
                            />
                        }
                        label={<Typography variant="body2">Show deprecated apps</Typography>}
                    />
                    {extraCheckboxControls}
                </Stack>
                {hasActiveFilters && (
                    <Button
                        size="small"
                        color="inherit"
                        startIcon={<X size={14} />}
                        onClick={onClearFilters}
                        sx={{ flexShrink: 0, color: 'text.secondary' }}
                    >
                        Clear filters
                    </Button>
                )}
            </Box>
        </Stack>
    );
}

export default AppsListFilters;
