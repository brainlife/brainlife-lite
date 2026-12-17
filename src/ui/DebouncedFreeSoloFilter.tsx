import { Autocomplete, SxProps, TextField } from '@mui/material';
import { useEffect, useRef, useState } from 'react';

const FILTER_DEBOUNCE_MS = 400;
const DISTINCT_OPTION_LIMIT = 100;

function filterDistinctOptions(options: string[], inputValue: string): string[] {
    const query = inputValue.trim();
    const lowerQuery = query.toLowerCase();
    const matching = query ? options.filter((value) => value.toLowerCase().includes(lowerQuery)) : options;
    const limited = matching.slice(0, DISTINCT_OPTION_LIMIT);
    if (query && !limited.some((value) => value.toLowerCase() === lowerQuery)) {
        return [query, ...limited];
    }
    return limited;
}

function DebouncedFreeSoloFilter({
    sx,
    label,
    options,
    loading = false,
    value,
    onCommit,
}: {
    sx?: SxProps;
    label: string;
    options: string[];
    loading?: boolean;
    value?: string;
    onCommit: (value: string | undefined) => void;
}) {
    const [inputValue, setInputValue] = useState(value ?? '');
    const lastEmitted = useRef(value ?? '');
    const onCommitRef = useRef(onCommit);
    onCommitRef.current = onCommit;

    const [syncedValue, setSyncedValue] = useState(value);

    if (value !== syncedValue) {
        setSyncedValue(value);
        setInputValue(value ?? '');
        lastEmitted.current = value ?? '';
    }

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
    }, [inputValue]);

    return (
        <Autocomplete
            freeSolo
            autoHighlight
            size="small"
            loading={loading}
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
                ...sx,
            }}
        />
    );
}

export default DebouncedFreeSoloFilter;
