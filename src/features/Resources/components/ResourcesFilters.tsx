import InputDebounced from '@/components/InputDebounced';
import { InputAdornment, Stack } from '@mui/material';
import { Search } from 'lucide-react';
import { ResourceStatusFilter } from '../hooks/useResourcesFilter';
import ResourceHealthFilter from './ResourceHealthFilter';

function ResourcesFilters({
    searchTerm,
    setSearchTerm,
    status,
    setStatus,
}: {
    searchTerm: string;
    setSearchTerm: (searchTerm: string) => void;
    status: ResourceStatusFilter;
    setStatus: (status: ResourceStatusFilter) => void;
}) {
    return (
        <Stack spacing={1.25}>
            <InputDebounced
                fullWidth
                size="medium"
                debounceMs={250}
                value={searchTerm}
                onDebouncedChange={setSearchTerm}
                placeholder="Search by name or description..."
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
            <ResourceHealthFilter value={status} onChange={setStatus} />
        </Stack>
    );
}

export default ResourcesFilters;
