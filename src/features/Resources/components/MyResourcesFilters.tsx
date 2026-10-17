import UsersSelector from '@/components/selectors/UsersSelector';
import { Box, Button } from '@mui/material';
import { X } from 'lucide-react';
import { EMPTY_MY_RESOURCES_FILTERS, IMyResourcesFilters } from '../hooks/useResourcesFilter';
import ResourceHealthFilter from './ResourceHealthFilter';

function MyResourcesFilters({
    filters,
    userIds,
    isLoadingUsers = false,
    onFiltersChange,
    onClearFilters,
}: {
    filters: IMyResourcesFilters;
    userIds: string[];
    isLoadingUsers?: boolean;
    onFiltersChange: (filters: IMyResourcesFilters) => void;
    onClearFilters: () => void;
}) {
    const updateFilters = (partialFilters: Partial<IMyResourcesFilters>) => {
        onFiltersChange({ ...filters, ...partialFilters });
    };

    const hasActiveFilters = filters.status !== EMPTY_MY_RESOURCES_FILTERS.status || filters.users.length > 0;

    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1.5,
                flexWrap: 'wrap',
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', minWidth: 0 }}>
                <Box sx={{ width: { xs: '100%', sm: 280 } }}>
                    <UsersSelector
                        size="small"
                        limitTags={1}
                        placeholder="Users"
                        selectedUsers={filters.users}
                        userIds={userIds}
                        isLoading={isLoadingUsers}
                        filterSelectedOptions={false}
                        onSelectedUsersChange={(users) => updateFilters({ users })}
                    />
                </Box>

                <ResourceHealthFilter value={filters.status} onChange={(status) => updateFilters({ status })} />
            </Box>

            {hasActiveFilters && (
                <Button
                    size="small"
                    color="inherit"
                    startIcon={<X size={14} />}
                    onClick={onClearFilters}
                    sx={{ flexShrink: 0, ml: 'auto', color: 'text.secondary' }}
                >
                    Clear filters
                </Button>
            )}
        </Box>
    );
}

export default MyResourcesFilters;
