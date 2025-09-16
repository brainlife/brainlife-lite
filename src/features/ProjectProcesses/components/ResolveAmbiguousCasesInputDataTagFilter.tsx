import { IRuleInputControl } from '@/features/ProjectProcessingPipeline/components/AddRuleModal.types';
import { datasetQueries } from '@/hooks/datasetQueries';
import { Autocomplete, FormControl, TextField, Typography, createFilterOptions } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';

interface ResolveAmbiguousCasesInputDataTagFilterProps {
    value: IRuleInputControl;
    onChange: (newValue: IRuleInputControl) => void;
}

interface TagOption {
    inputValue?: string;
    title: string;
}

const filter = createFilterOptions<TagOption>();

function ResolveAmbiguousCasesInputDataTagFilter({ value, onChange }: ResolveAmbiguousCasesInputDataTagFilterProps) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: datasets, isLoading } = useQuery(datasetQueries.project.id(projectId, undefined));
    const [inputValue, setInputValue] = useState<TagOption | null>(null);

    const allDatatypeTags = useMemo(() => {
        const distinctDatatypeTags = new Set<string>();
        datasets?.datasets.forEach((dataset) => {
            dataset.datatype_tags?.forEach((tag) => {
                distinctDatatypeTags.add(tag);
            });
        });
        return Array.from(distinctDatatypeTags);
    }, [datasets]);

    const options = useMemo(() => {
        return allDatatypeTags.map((tag) => ({ title: tag }));
    }, [allDatatypeTags]);

    return (
        <FormControl>
            <Typography variant="body2">Filter by Datatype Tag</Typography>
            <Typography
                variant="body2"
                color="text.secondary"
                sx={{ marginBottom: '4px', display: 'block', fontSize: '12px' }}
            >
                Data tags are used to describe the format and type of the data. Exclusion is also supported (
                <strong style={{ margin: '0 3px' }}>!</strong>datatype_tag_to_exclude)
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

                    if (value.filterByExtraDatatypeTags.includes(tagToAdd)) return;

                    onChange({
                        ...value,
                        filterByExtraDatatypeTags: [...value.filterByExtraDatatypeTags, tagToAdd],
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
                        placeholder="Add new datatype tag filter"
                    />
                )}
            />
        </FormControl>
    );
}

export default ResolveAmbiguousCasesInputDataTagFilter;
