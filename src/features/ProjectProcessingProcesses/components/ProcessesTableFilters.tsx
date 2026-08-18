import TaskStatusIcon from '@/components/TaskStatusIcon';
import { ETaskStatus } from '@/models/Instance.model';
import { Autocomplete, Box, Button, TextField, Tooltip, Typography } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { filterDistinctOptions, ProcessesTableStatusOption } from '../processesTable.query';
import { ProcessesTableFiltersState } from '../processesTable.types';

export type ProcessesTableFilterOptions = {
    statuses: ProcessesTableStatusOption[];
    subjects: string[];
    sessions: string[];
    apps: string[];
    resources: string[];
};

const FILTER_DEBOUNCE_MS = 400;

function DebouncedFreeSoloFilter({
    label,
    options,
    value,
    onCommit,
}: {
    label: string;
    options: string[];
    value?: string;
    onCommit: (value: string | undefined) => void;
}) {
    const [inputValue, setInputValue] = useState(value ?? '');
    const lastEmitted = useRef(value ?? '');
    const onCommitRef = useRef(onCommit);
    onCommitRef.current = onCommit;

    useEffect(() => {
        setInputValue(value ?? '');
        lastEmitted.current = value ?? '';
    }, [value]);

    const emit = (nextValue: string) => {
        const next = nextValue.trim();
        if (next === lastEmitted.current) return;
        lastEmitted.current = next;
        onCommitRef.current(next || undefined);
    };

    useEffect(() => {
        const timeout = setTimeout(() => {
            emit(inputValue);
        }, FILTER_DEBOUNCE_MS);
        return () => clearTimeout(timeout);
        // emit is stable over refs
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [inputValue]);

    return (
        <Autocomplete
            freeSolo
            autoHighlight
            size="small"
            options={options}
            value={value ?? null}
            inputValue={inputValue}
            onInputChange={(_event, nextInput, reason) => {
                if (reason === 'reset') return;
                setInputValue(nextInput);
                if (reason === 'clear') emit('');
            }}
            onChange={(_event, nextValue) => {
                const next = typeof nextValue === 'string' ? nextValue.trim() : '';
                setInputValue(next);
                emit(next);
            }}
            filterOptions={(availableOptions, state) => filterDistinctOptions(availableOptions, state.inputValue)}
            renderInput={(params) => <TextField {...params} label={label} />}
            sx={{
                width: 140,
                flexShrink: 0,
            }}
        />
    );
}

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

    const update = (partial: Partial<ProcessesTableFiltersState>) => {
        onChange({ ...filters, ...partial });
    };

    const commitField = (field: 'subject' | 'session', value: string | undefined) => {
        onChangeRef.current({ ...filtersRef.current, [field]: value });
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
                gap: 2,
                mt: 0.5,
                width: '100%',
                minWidth: 0,
            }}
        >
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

            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    flexShrink: 0,
                }}
            >
                <DebouncedFreeSoloFilter
                    label="Subject"
                    options={options.subjects}
                    value={filters.subject}
                    onCommit={(subject) => commitField('subject', subject)}
                />

                <DebouncedFreeSoloFilter
                    label="Session"
                    options={options.sessions}
                    value={filters.session}
                    onCommit={(session) => commitField('session', session)}
                />
            </Box>

            <Autocomplete
                size="small"
                options={options.apps}
                value={filters.app ?? null}
                onChange={(_event, value) => update({ app: value ?? undefined })}
                renderInput={(params) => <TextField {...params} label="App" />}
                sx={filterSx}
            />

            <Tooltip title="This feature is not available yet">
                <Autocomplete
                    size="small"
                    options={options.resources}
                    value={filters.resource ?? null}
                    onChange={(_event, value) => update({ resource: value ?? undefined })}
                    renderInput={(params) => <TextField {...params} label="Resource" />}
                    sx={filterSx}
                    disabled
                />
            </Tooltip>

            {hasActiveFilters && (
                <Button size="small" onClick={onClear} sx={{ textTransform: 'none', flexShrink: 0 }}>
                    Clear all
                </Button>
            )}
        </Box>
    );
}

export default ProcessesTableFilters;
