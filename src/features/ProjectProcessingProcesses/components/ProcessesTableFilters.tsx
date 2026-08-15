import TaskStatusIcon from '@/components/TaskStatusIcon';
import { ETaskStatus } from '@/models/Instance.model';
import { Autocomplete, Box, Button, TextField, Typography } from '@mui/material';
import { ProcessesTableFiltersState } from '../processesTable.types';

export type ProcessesTableFilterOptions = {
    statuses: string[];
    subjectSessions: string[];
    apps: string[];
    rules: { id: string; label: string }[];
    resources: string[];
};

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

    const update = (partial: Partial<ProcessesTableFiltersState>) => {
        onChange({ ...filters, ...partial });
    };

    const filterSx = {
        flex: '1 1 0',
        minWidth: 0,
    };

    return (
        <Box
            sx={{
                display: 'flex',
                flexWrap: 'nowrap',
                alignItems: 'center',
                gap: 1,
                pb: 1,
                my: 1,
                width: '100%',
                minWidth: 0,
            }}
        >
            <Autocomplete
                size="small"
                options={options.statuses}
                value={filters.status ?? null}
                onChange={(_event, value) => update({ status: value ?? undefined })}
                getOptionLabel={(option) => option}
                renderOption={(props, option) => (
                    <Box component="li" {...props} key={option} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <TaskStatusIcon iconSize={16} status={option as ETaskStatus} />
                        <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                            {option}
                        </Typography>
                    </Box>
                )}
                renderInput={(params) => <TextField {...params} label="Status" />}
                sx={filterSx}
            />

            <Autocomplete
                size="small"
                options={options.subjectSessions}
                value={filters.subjectSession ?? null}
                onChange={(_event, value) => update({ subjectSession: value ?? undefined })}
                renderInput={(params) => <TextField {...params} label="Subject / Session" />}
                sx={filterSx}
            />

            <Autocomplete
                size="small"
                options={options.rules}
                getOptionLabel={(option) => option.label}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                value={options.rules.find((rule) => rule.id === filters.ruleId) ?? null}
                onChange={(_event, value) => update({ ruleId: value?.id })}
                renderInput={(params) => <TextField {...params} label="Rule" />}
                sx={filterSx}
            />

            <Autocomplete
                size="small"
                options={options.apps}
                value={filters.app ?? null}
                onChange={(_event, value) => update({ app: value ?? undefined })}
                renderInput={(params) => <TextField {...params} label="App" />}
                sx={filterSx}
            />

            <Autocomplete
                size="small"
                options={options.resources}
                value={filters.resource ?? null}
                onChange={(_event, value) => update({ resource: value ?? undefined })}
                renderInput={(params) => <TextField {...params} label="Resource" />}
                sx={filterSx}
            />

            {hasActiveFilters && (
                <Button size="small" onClick={onClear} sx={{ textTransform: 'none', flexShrink: 0 }}>
                    Clear all
                </Button>
            )}
        </Box>
    );
}

export default ProcessesTableFilters;
