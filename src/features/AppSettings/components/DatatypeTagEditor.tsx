import { Autocomplete, TextField, createFilterOptions } from '@mui/material';
import { useMemo } from 'react';

interface TagOption {
    inputValue?: string;
    title: string;
}

const filter = createFilterOptions<TagOption>();

function getTagTitle(option: TagOption | string): string {
    if (typeof option === 'string') return option;
    return option.inputValue ?? option.title;
}

function DatatypeTagEditor({
    id,
    label,
    placeholder,
    value,
    options,
    onChange,
    helperText,
}: {
    id?: string;
    label?: string;
    placeholder?: string;
    value: string[];
    options: string[];
    onChange: (tags: string[]) => void;
    helperText?: string;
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
            isOptionEqualToValue={(option, selected) => getTagTitle(option) === getTagTitle(selected)}
            filterOptions={(opts, params) => {
                const filtered = filter(opts, params);
                const { inputValue } = params;
                const trimmedInput = inputValue.trim();
                if (trimmedInput === '') return filtered;

                const isExisting = opts.some((option) => trimmedInput === option.title);
                if (isExisting) return filtered;

                if (value.includes(trimmedInput)) {
                    filtered.push({ title: trimmedInput });
                } else {
                    filtered.push({ inputValue: trimmedInput, title: `Add "${trimmedInput}"` });
                }
                return filtered;
            }}
            getOptionLabel={(option) => getTagTitle(option)}
            onChange={(_, newValue) => {
                const nextTags = newValue.map((option) => getTagTitle(option));
                const duplicateTag = nextTags.find((tag, index) => nextTags.indexOf(tag) !== index);
                if (duplicateTag) {
                    onChange(value.filter((tag) => tag !== duplicateTag));
                    return;
                }
                onChange(nextTags);
            }}
            renderInput={(params) => (
                <TextField {...params} id={id} label={label} placeholder={placeholder} helperText={helperText} />
            )}
        />
    );
}

export default DatatypeTagEditor;
