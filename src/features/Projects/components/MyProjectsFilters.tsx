import AppSelector from '@/components/selectors/AppSelector';
import DatatypeSelector from '@/components/selectors/DatatypeSelector';
import ResourceSelector from '@/components/selectors/ResourceSelector';
import UserSelector from '@/components/selectors/UserSelector';
import { ProjectAccessFilter } from '@/hooks/projectQueries';
import { IBrainlifeLiteProfile } from '@/hooks/userQueries';
import { IApp, IDataType } from '@/models/App.model';
import { IResource } from '@/models/Resource.model';
import { Box, Button, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { Globe, Lock, X } from 'lucide-react';
import { ReactNode } from 'react';
import { EMPTY_MY_PROJECTS_FILTERS, IMyProjectsFilters } from '../hooks/useSearchMyProjects';

type MyProjectsFilterOptions = {
    apps: IApp[];
    datatypes: IDataType[];
    users: IBrainlifeLiteProfile[];
    resources: IResource[];
};

const ACCESS_OPTIONS: {
    value: ProjectAccessFilter | '';
    label: string;
    icon?: ReactNode;
    selectedColor?: string;
}[] = [
    { value: '', label: 'Any' },
    { value: 'public', label: 'Public', icon: <Globe size={12} />, selectedColor: 'primary.main' },
    { value: 'private_listed', label: 'Listed', icon: <Lock size={12} />, selectedColor: 'grey.600' },
    { value: 'private', label: 'Private', icon: <Lock size={12} />, selectedColor: 'grey.600' },
];

function MyProjectsFilters({
    filters,
    filterOptions,
    isLoadingApps = false,
    isLoadingDatatypes = false,
    isLoadingUsers = false,
    isLoadingResources = false,
    onFiltersChange,
    onClearFilters,
}: {
    filters: IMyProjectsFilters;
    filterOptions: MyProjectsFilterOptions;
    isLoadingApps?: boolean;
    isLoadingDatatypes?: boolean;
    isLoadingUsers?: boolean;
    isLoadingResources?: boolean;
    onFiltersChange: (filters: IMyProjectsFilters) => void;
    onClearFilters: () => void;
}) {
    const updateFilters = (partialFilters: Partial<IMyProjectsFilters>) => {
        onFiltersChange({ ...filters, ...partialFilters });
    };

    const hasActiveFilters =
        filters.apps.length > 0 ||
        filters.datatypes.length > 0 ||
        filters.users.length > 0 ||
        filters.resources.length > 0 ||
        filters.access !== EMPTY_MY_PROJECTS_FILTERS.access;

    return (
        <Stack spacing={1.25}>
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
                <AppSelector
                    size="small"
                    limitTags={1}
                    options={filterOptions.apps}
                    value={filters.apps}
                    isLoading={isLoadingApps}
                    onChange={(apps) => updateFilters({ apps })}
                />
                <DatatypeSelector
                    size="small"
                    limitTags={1}
                    options={filterOptions.datatypes}
                    value={filters.datatypes}
                    isLoading={isLoadingDatatypes}
                    onChange={(datatypes) => updateFilters({ datatypes })}
                />
                <UserSelector
                    size="small"
                    limitTags={1}
                    options={filterOptions.users}
                    value={filters.users}
                    isLoading={isLoadingUsers}
                    onChange={(users) => updateFilters({ users })}
                />
                <ResourceSelector
                    size="small"
                    limitTags={1}
                    options={filterOptions.resources}
                    value={filters.resources}
                    isLoading={isLoadingResources}
                    onChange={(resources) => updateFilters({ resources })}
                />
            </Box>

            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1.5,
                    flexWrap: 'wrap',
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', minWidth: 0 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0 }}>
                        Access
                    </Typography>
                    <ToggleButtonGroup
                        exclusive
                        size="small"
                        value={filters.access}
                        onChange={(_, value: ProjectAccessFilter | '' | null) => {
                            if (value === null) return;
                            updateFilters({ access: value });
                        }}
                        aria-label="Filter by access"
                        sx={{
                            flexWrap: 'wrap',
                            '& .MuiToggleButton-root': {
                                textTransform: 'none',
                                px: 1.25,
                                py: 0.25,
                                fontSize: '0.75rem',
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
                        {ACCESS_OPTIONS.map((option) => (
                            <ToggleButton
                                key={option.value || 'any'}
                                value={option.value}
                                sx={
                                    option.selectedColor
                                        ? { '&.Mui-selected': { color: option.selectedColor } }
                                        : undefined
                                }
                            >
                                {option.icon}
                                {option.label}
                            </ToggleButton>
                        ))}
                    </ToggleButtonGroup>
                </Box>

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

export default MyProjectsFilters;
