import { Autocomplete, TextField, createFilterOptions } from '@mui/material';
import { useMemo } from 'react';

interface TagOption {
    inputValue?: string;
    title: string;
}

const filter = createFilterOptions<TagOption>();

function DatatypeTagEditor({
    value,
    options,
    onChange,
}: {
    value: string[];
    options: string[];
    onChange: (tags: string[]) => void;
}) {
    const selectedOptions = useMemo(() => value.map((tag) => ({ title: tag })), [value]);
    const availableOptions = useMemo(() => options.map((tag) => ({ title: tag })), [options]);

    return (
        <Autocomplete<TagOption, true, false, true>
            multiple
            freeSolo
            size="small"
            options={availableOptions}
            value={selectedOptions}
            filterOptions={(opts, params) => {
                const filtered = filter(opts, params);
                const { inputValue } = params;
                const isExisting = opts.some((option) => inputValue === option.title);
                if (inputValue !== '' && !isExisting) {
                    filtered.push({ inputValue, title: `Add "${inputValue}"` });
                }
                return filtered;
            }}
            getOptionLabel={(option) => {
                if (typeof option === 'string') return option;
                if (option.inputValue) return option.inputValue;
                return option.title;
            }}
            onChange={(_, newValue) => {
                const tags = newValue.map((option) => {
                    if (typeof option === 'string') return option;
                    if (option.inputValue) return option.inputValue;
                    return option.title;
                });
                onChange(tags);
            }}
            renderInput={(params) => <TextField {...params} placeholder="Datatype Tags" />}
        />
    );
}

export default DatatypeTagEditor;
