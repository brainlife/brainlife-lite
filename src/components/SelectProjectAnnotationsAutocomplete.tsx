import useGetAnnotationsInProject from '@/domains/dataset/useGetAllDatasetTagsInProject';
import {
    Autocomplete,
    AutocompleteProps,
    Box,
    createFilterOptions,
    SxProps,
    TextField,
    Typography,
    Theme,
} from '@mui/material';
import { XIcon } from 'lucide-react';
import { useMemo } from 'react';

interface IAnnotation {
    inputValue?: string;
    title: string;
}
const filter = createFilterOptions<IAnnotation>();

const renderValue: AutocompleteProps<IAnnotation, true, false, false, 'div'>['renderValue'] = (
    values,
    getItemProps
) => {
    return (
        <Box sx={{ display: 'flex' }}>
            {values.map(({ title }, index) => (
                <Typography
                    key={title}
                    variant="body2"
                    sx={{
                        wordBreak: 'break-word',
                        display: 'flex',
                        alignItems: 'center',
                        color: 'info.main',
                        borderRadius: '4px',
                        border: '1px solid',
                        borderColor: 'info.main',
                        height: `14px`,
                        padding: `3px`,
                        lineHeight: 'normal',
                        fontSize: `10px`,
                        margin: `2px`,
                    }}
                >
                    {title}
                    <XIcon
                        size={14}
                        style={{ marginLeft: '4px', cursor: 'pointer' }}
                        color="gray"
                        onClick={getItemProps({ index }).onDelete}
                    />
                </Typography>
            ))}
        </Box>
    );
};

function SelectProjectAnnotationsAutocomplete({
    projectId,
    onChange,
    annotations,
    placeholder = '',
    isLoading = false,
    sx,
}: {
    projectId: string | undefined;
    placeholder?: string;
    onChange: (annotations: string[]) => void;
    annotations: string[];
    isLoading?: boolean;
    sx?: SxProps<Theme>;
}) {
    const { data, isLoading: isLoadingAnnotations } = useGetAnnotationsInProject(projectId);

    const autocompleteValues: IAnnotation[] = useMemo(() => {
        return annotations.map((a) => ({ title: a }));
    }, [annotations]);

    const autoCompleteOptions: IAnnotation[] = useMemo(() => {
        return (data ?? []).map((d) => ({ title: d })) || [];
    }, [data]);

    return (
        <Autocomplete
            fullWidth
            size="small"
            multiple
            slotProps={{ paper: { sx: { fontSize: '12px' } } }} // for the no options text
            loading={isLoading || isLoadingAnnotations}
            value={autocompleteValues}
            options={autoCompleteOptions}
            getOptionLabel={(option) => {
                // Value selected with enter, right from the input
                if (typeof option === 'string') {
                    return option;
                }
                // Add "xxx" option created dynamically
                if (option.inputValue) {
                    return option.inputValue;
                }
                // Regular option
                return option.title;
            }}
            isOptionEqualToValue={(a, b) => a.title === b.title}
            onChange={(_, value) => {
                onChange(value.map((v) => (v.inputValue ? v.inputValue : v.title)));
            }}
            filterOptions={(options, params) => {
                const filtered = filter(options, params);
                const { inputValue } = params;
                // Suggest the creation of a new value
                const isExisting = options.some((option) => inputValue === option.title);
                if (inputValue !== '' && !isExisting) {
                    filtered.push({
                        inputValue,
                        title: `Add "${inputValue}"`,
                    });
                }
                return filtered;
            }}
            renderOption={(props, option) => (
                <li {...props} style={{ fontSize: '12px' }}>
                    {option.title}
                </li>
            )}
            renderValue={renderValue}
            renderInput={(params) => (
                <TextField
                    {...params}
                    slotProps={{ input: { ...params.InputProps, sx: { fontSize: '12px' } } }}
                    placeholder={placeholder}
                    size="small"
                    sx={{ padding: 0 }}
                />
            )}
            sx={sx}
        />
    );
}

export default SelectProjectAnnotationsAutocomplete;
