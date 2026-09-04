import AppSelector from '@/components/selectors/AppSelector';
import DatatypeSelector from '@/components/selectors/DatatypeSelector';
import UserSelector from '@/components/selectors/UserSelector';
import { IBrainlifeLiteProfile } from '@/hooks/userQueries';
import { IApp, IDataType } from '@/models/App.model';
import { Box, Button, FormControl, InputLabel, MenuItem, Paper, Select, Stack, Typography } from '@mui/material';
import { X } from 'lucide-react';
import { ProjectSortBy, ProjectSortDirection } from '@/hooks/projectQueries';
import { IPublicProjectsFilters } from '../hooks/useSearchPublicProjects';

type PublicProjectsFilterOptions = {
    apps: IApp[];
    datatypes: IDataType[];
    users: IBrainlifeLiteProfile[];
};

function PublicProjectsFilters({
    filters,
    filterOptions,
    isLoadingApps = false,
    isLoadingDatatypes = false,
    isLoadingUsers = false,
    filteredCount,
    totalCount,
    onFiltersChange,
    onClearFilters,
}: {
    filters: IPublicProjectsFilters;
    filterOptions: PublicProjectsFilterOptions;
    isLoadingApps?: boolean;
    isLoadingDatatypes?: boolean;
    isLoadingUsers?: boolean;
    filteredCount: number;
    totalCount: number;
    onFiltersChange: (filters: IPublicProjectsFilters) => void;
    onClearFilters: () => void;
}) {
    const updateFilters = (partialFilters: Partial<IPublicProjectsFilters>) => {
        onFiltersChange({ ...filters, ...partialFilters });
    };

    const hasActiveFilters =
        filters.search.trim().length > 0 ||
        filters.apps.length > 0 ||
        filters.datatypes.length > 0 ||
        filters.users.length > 0;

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
                borderTopColor: 'section.projects',
                overflow: 'hidden',
            }}
        >
            <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: 2 }}>
                <Stack spacing={2}>
                    <AppSelector
                        options={filterOptions.apps}
                        value={filters.apps}
                        isLoading={isLoadingApps}
                        onChange={(apps) => updateFilters({ apps })}
                    />

                    <DatatypeSelector
                        options={filterOptions.datatypes}
                        value={filters.datatypes}
                        isLoading={isLoadingDatatypes}
                        onChange={(datatypes) => updateFilters({ datatypes })}
                    />

                    <UserSelector
                        options={filterOptions.users}
                        value={filters.users}
                        isLoading={isLoadingUsers}
                        onChange={(users) => updateFilters({ users })}
                    />

                    <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
                        <FormControl size="medium" fullWidth sx={{ minWidth: 0 }}>
                            <InputLabel id="public-projects-sort-label">Sort by</InputLabel>
                            <Select
                                labelId="public-projects-sort-label"
                                label="Sort by"
                                value={filters.sortBy}
                                onChange={(event) => updateFilters({ sortBy: event.target.value as ProjectSortBy })}
                            >
                                <MenuItem value="create_date">Date created</MenuItem>
                                <MenuItem value="update_date">Date last updated</MenuItem>
                                <MenuItem value="name">Name</MenuItem>
                            </Select>
                        </FormControl>

                        <FormControl size="medium" sx={{ width: 100, flexShrink: 0 }}>
                            <InputLabel id="public-projects-sort-direction-label">Order</InputLabel>
                            <Select
                                labelId="public-projects-sort-direction-label"
                                label="Order"
                                value={filters.sortDirection}
                                onChange={(event) =>
                                    updateFilters({ sortDirection: event.target.value as ProjectSortDirection })
                                }
                            >
                                <MenuItem value="asc">ASC</MenuItem>
                                <MenuItem value="desc">DESC</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>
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
                    {filteredCount === totalCount
                        ? `${filteredCount} project${filteredCount === 1 ? '' : 's'}`
                        : `Showing ${filteredCount} of ${totalCount} projects`}
                </Typography>
            </Stack>
        </Paper>
    );
}

export default PublicProjectsFilters;
