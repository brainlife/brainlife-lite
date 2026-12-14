import InputDebounced from '@/ui/InputDebounced';
import SortBy, { SortByOption } from '@/ui/SortBy';
import AppSelector from '@/domains/app/AppSelector';
import DatatypeSelector from '@/domains/datatype/DatatypeSelector';
import ResourceSelector from './ResourceSelector';
import UsersSelector from '@/domains/user/UsersSelector';
import { ProjectAccessFilter, ProjectSortBy, ProjectSortDirection } from '@/domains/project/projectQueries';
import { IBrainlifeLiteProfile } from '@/domains/user/userQueries';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { IApp } from '@/domains/app/App.model';
import { IResource } from '@/domains/resource/Resource.model';
import { Box, Button, InputAdornment, Stack, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { Globe, Lock, Search, X } from 'lucide-react';
import { ReactNode } from 'react';
import {
    PROJECT_SORT_OPTIONS,
    ProjectSortSelection,
    projectSortSelection,
    splitProjectSortSelection,
} from './ProjectFilters.helpers';

const SORT_OPTIONS: SortByOption<ProjectSortSelection>[] = PROJECT_SORT_OPTIONS.map(({ value, label, Icon }) => ({
    value,
    label,
    icon: <Icon size={14} />,
}));

type ProjectFiltersState = {
    search: string;
    apps: IApp[];
    datatypes: IDataType[];
    users: IBrainlifeLiteProfile[];
    sortBy: ProjectSortBy;
    sortDirection: ProjectSortDirection;
    resources?: IResource[];
    access?: ProjectAccessFilter | '';
};

type ProjectFilterOptions = {
    apps: IApp[];
    datatypes: IDataType[];
    resources?: IResource[];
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

function ProjectFilters<Filters extends ProjectFiltersState>({
    filters,
    filterOptions,
    showResources = true,
    showAccess = true,
    isLoadingApps = false,
    isLoadingDatatypes = false,
    isLoadingResources = false,
    isLoadingUsers = false,
    userIds,
    onFiltersChange,
    onClearFilters,
}: {
    filters: Filters;
    filterOptions: ProjectFilterOptions;
    showResources?: boolean;
    showAccess?: boolean;
    isLoadingApps?: boolean;
    isLoadingDatatypes?: boolean;
    isLoadingResources?: boolean;
    isLoadingUsers?: boolean;
    userIds?: string[];
    onFiltersChange: (filters: Filters) => void;
    onClearFilters: () => void;
}) {
    const updateFilters = (partialFilters: Partial<ProjectFiltersState>) => {
        onFiltersChange({ ...filters, ...partialFilters } as Filters);
    };

    const hasActiveFilters =
        filters.apps.length > 0 ||
        filters.datatypes.length > 0 ||
        filters.users.length > 0 ||
        (showResources && (filters.resources?.length ?? 0) > 0) ||
        (showAccess && (filters.access ?? '') !== '');

    const selectorColumnCount = showResources ? 4 : 3;

    return (
        <Stack spacing={1.25}>
            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" alignItems="stretch">
                <InputDebounced
                    size="small"
                    debounceMs={250}
                    value={filters.search}
                    onDebouncedChange={(search) => updateFilters({ search })}
                    placeholder="Search by name or description..."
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
                    value={projectSortSelection(filters.sortBy, filters.sortDirection)}
                    options={SORT_OPTIONS}
                    onChange={(selection) => updateFilters(splitProjectSortSelection(selection))}
                />
            </Stack>

            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                        xs: '1fr',
                        sm: '1fr 1fr',
                        md: `repeat(${selectorColumnCount}, minmax(0, 1fr))`,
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
                <UsersSelector
                    size="small"
                    limitTags={1}
                    placeholder="Users"
                    selectedUsers={filters.users}
                    userIds={userIds}
                    isLoading={isLoadingUsers}
                    filterSelectedOptions={userIds === undefined}
                    onSelectedUsersChange={(users) => updateFilters({ users })}
                />
                {showResources && (
                    <ResourceSelector
                        size="small"
                        limitTags={1}
                        options={filterOptions.resources ?? []}
                        value={filters.resources ?? []}
                        isLoading={isLoadingResources}
                        onChange={(resources) => updateFilters({ resources })}
                    />
                )}
            </Box>

            {(showAccess || hasActiveFilters) && (
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: showAccess ? 'space-between' : 'flex-end',
                        gap: 1.5,
                        flexWrap: 'wrap',
                    }}
                >
                    {showAccess && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', minWidth: 0 }}>
                            <ToggleButtonGroup
                                exclusive
                                size="small"
                                value={filters.access ?? ''}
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
                    )}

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
            )}
        </Stack>
    );
}

export default ProjectFilters;
