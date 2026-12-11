import DebouncedFreeSoloFilter from '@/components/DebouncedFreeSoloFilter';
import TaskStatusIcon from '@/components/TaskStatusIcon';
import { ProcessesTableFilterOptions } from '@/features/ProjectProcessingProcesses/processesTable.types';
import { ProcessesTableFiltersState } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext.helpers';
import { appQueries } from '@/domains/app/appQueries';
import { IApp } from '@/domains/app/App.model';
import { ETaskStatus } from '@/domains/instance/Instance.model';
import { Autocomplete, Box, Button, TextField, Tooltip, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useRef } from 'react';

function ProcessesTableFilters({
    filters,
    options,
    onChange,
    onClear,
}: {
    filters: ProcessesTableFiltersState;
    options: ProcessesTableFilterOptions;
    onChange: (next: ProcessesTableFiltersState) => void;
    onClear: () => void;
}) {
    const hasActiveFilters = Object.values(filters).some((value) => !!value);
    const filtersRef = useRef(filters);
    const onChangeRef = useRef(onChange);
    filtersRef.current = filters;
    onChangeRef.current = onChange;

    const { data: apps, isLoading } = useQuery(appQueries.byGithubServices.services(options.apps));
    const githubToApp = useMemo(() => {
        const map = new Map<string, IApp>();
        for (const app of apps ?? []) {
            if (app.github) {
                map.set(app.github, app);
            }
        }
        return map;
    }, [apps]);
    const appFilterOptions = useMemo(() => {
        const seen = new Set<string>();
        const uniqueOptions: { _id?: string; github: string; name: string }[] = [];

        for (const github of options.apps) {
            const app = githubToApp.get(github);
            const option = {
                _id: app?._id,
                github,
                name: app?.name ?? github,
            };
            const key = `${option._id ?? ''}\0${option.github}\0${option.name}`;
            if (seen.has(key)) continue;
            seen.add(key);
            uniqueOptions.push(option);
        }

        return uniqueOptions;
    }, [githubToApp, options.apps]);

    const update = (partial: Partial<ProcessesTableFiltersState>) => {
        onChange({ ...filters, ...partial });
    };

    const commitField = (field: 'process', value: string | undefined) => {
        onChangeRef.current({ ...filtersRef.current, [field]: value });
    };

    const filterSx = {
        flex: '1 1 0',
        minWidth: 0,
        width: '100%',
        '& .MuiOutlinedInput-root': {
            fontSize: 13,
            height: 30,
        },
        '& .MuiInputLabel-root': {
            fontSize: 13,
        },
        '& .MuiInputLabel-root:not(.MuiInputLabel-shrink)': {
            transform: 'translate(14px, 6px) scale(1)',
        },
        '& .MuiSvgIcon-root': {
            fontSize: 16,
        },
    };

    return (
        <Box
            sx={{
                display: 'flex',
                flexWrap: 'nowrap',
                alignItems: 'center',
                gap: 2,
                boxSizing: 'border-box',
                width: '100%',
                minWidth: 0,
            }}
        >
            <DebouncedFreeSoloFilter
                label="Process"
                options={options.names}
                value={filters.process}
                onCommit={(process) => commitField('process', process)}
                sx={filterSx}
            />

            <Autocomplete
                size="small"
                loading={isLoading}
                options={appFilterOptions}
                getOptionLabel={(option) => option.name}
                isOptionEqualToValue={(option, value) => option.github === value.github}
                value={appFilterOptions.find((option) => option.github === filters.app) ?? null}
                onChange={(_event, value) => update({ app: value?.github })}
                filterOptions={(availableOptions, { inputValue }) => {
                    const query = inputValue.trim().toLowerCase();
                    if (!query) return availableOptions;
                    return availableOptions.filter(
                        (option) =>
                            option.name.toLowerCase().includes(query) || option.github.toLowerCase().includes(query)
                    );
                }}
                renderInput={(params) => <TextField {...params} label="App" />}
                sx={filterSx}
            />

            <Autocomplete
                size="small"
                options={options.statuses}
                getOptionLabel={(option) => `${option.status} (${option.count.toLocaleString()})`}
                isOptionEqualToValue={(option, value) => option.status === value.status}
                value={options.statuses.find((option) => option.status === filters.status) ?? null}
                onChange={(_event, value) => update({ status: value?.status })}
                renderOption={(props, option) => (
                    <Box
                        component="li"
                        {...props}
                        key={option.status}
                        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                    >
                        <TaskStatusIcon iconSize={16} status={option.status as ETaskStatus} />
                        <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                            {option.status}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            ({option.count.toLocaleString()})
                        </Typography>
                    </Box>
                )}
                renderInput={(params) => <TextField {...params} label="Status" />}
                sx={filterSx}
            />

            <Tooltip title="This feature is not available yet">
                <Autocomplete
                    size="small"
                    options={[]}
                    value={null}
                    onChange={() => {}}
                    renderInput={(params) => <TextField {...params} label="Resource" />}
                    sx={filterSx}
                    disabled
                />
            </Tooltip>

            {hasActiveFilters && (
                <Button
                    size="small"
                    onClick={onClear}
                    sx={{ textTransform: 'none', flexShrink: 0, minWidth: 0, px: 1 }}
                >
                    Clear all
                </Button>
            )}
        </Box>
    );
}

export default ProcessesTableFilters;
