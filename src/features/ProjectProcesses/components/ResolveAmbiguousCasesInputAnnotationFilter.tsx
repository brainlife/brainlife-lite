import { IRuleInputControl } from '@/features/ProjectProcessingPipeline/components/AddRuleModal.types';
import useGetDatasetTagsInProjectByProjectId from '@/hooks/useGetAllDatasetTagsInProjectByProjectId';
import { Autocomplete, FormControl, TextField, Typography, createFilterOptions } from '@mui/material';
import { useState } from 'react';
import { useParams } from 'react-router-dom';

interface ResolveAmbiguousCasesInputAnnotationFilterProps {
    value: IRuleInputControl;
    onChange: (newValue: IRuleInputControl) => void;
}

interface TagOption {
    inputValue?: string;
    title: string;
}

const filter = createFilterOptions<TagOption>();

function ResolveAmbiguousCasesInputAnnotationFilter({
    value,
    onChange,
}: ResolveAmbiguousCasesInputAnnotationFilterProps) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: tags, isLoading } = useGetDatasetTagsInProjectByProjectId(projectId);
    const [inputValue, setInputValue] = useState<TagOption | null>(null);

    const options = tags?.map((tag) => ({ title: tag })) ?? [];

    return (
        <FormControl>
            <Typography variant="body2">Filter by Annotation</Typography>
            <Typography
                variant="body2"
                color="text.secondary"
                sx={{ marginBottom: '4px', display: 'block', fontSize: '12px' }}
            >
                Annotations are used to describe the data and is added by the user. Annotation exclusion is also
                supported (<strong style={{ margin: '0 3px' }}>!</strong>annotation_to_exclude)
            </Typography>
            <Autocomplete<TagOption>
                size="small"
                selectOnFocus
                clearOnBlur
                handleHomeEndKeys
                options={options}
                loading={isLoading}
                value={inputValue}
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
                onChange={(_, newValue) => {
                    if (!newValue) return;

                    let tagToAdd: string;
                    if (typeof newValue === 'string') {
                        tagToAdd = newValue;
                    } else if (newValue.inputValue) {
                        // Create a new value from the user input
                        tagToAdd = newValue.inputValue;
                    } else {
                        tagToAdd = newValue.title;
                    }

                    if (value.filterByTags.includes(tagToAdd)) return;
                    onChange({
                        ...value,
                        filterByTags: [...value.filterByTags, tagToAdd],
                    });
                    // Clear the input value after selection
                    setInputValue(null);
                }}
                renderOption={(params, option) => (
                    <li {...params} style={{ fontSize: '10px' }} key={option.title}>
                        {option.title}
                    </li>
                )}
                renderInput={(params) => (
                    <TextField
                        {...params}
                        slotProps={{
                            input: { ...params.InputProps, sx: { fontSize: '12px' } },
                        }}
                        placeholder="Add new annotation filter"
                    />
                )}
            />
        </FormControl>
    );
}

export default ResolveAmbiguousCasesInputAnnotationFilter;
