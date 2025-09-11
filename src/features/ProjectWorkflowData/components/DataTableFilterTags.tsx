import { IAutocompleteBaseOption } from '@/components/AutocompleteChakra/AutocompleteChakra.types';
import AutocompleteMulti from '@/components/AutocompleteChakra/AutocompleteMultiChakra';
import { datasetQueries } from '@/hooks/datasetQueries';
import { Box } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { MultiValue } from 'chakra-react-select';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';

function DataTableFilterTags({ value, onChange }: { value: string[]; onChange: (vals: string[]) => void }) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(datasetQueries.project.id(projectId, undefined));

    const allTags = useMemo(() => {
        if (!data?.datasets) return [];

        const distinctTags = new Set<string>();

        for (const dataset of data.datasets) {
            for (const tag of dataset.tags ?? []) {
                if (distinctTags.has(tag)) continue;
                distinctTags.add(tag);
            }
        }
        return Array.from(distinctTags).map((x) => ({ value: x, label: x }));
    }, [data?.datasets]);

    const selectedOptions = useMemo(() => {
        if (!value) return [];
        return value.map((x) => ({
            value: x,
            label: x,
        }));
    }, [value]);

    const handleChange = (newValue: MultiValue<IAutocompleteBaseOption<string>>) => {
        onChange(newValue.map((x) => x.value));
    };

    return (
        <Box bgColor="currBgColor">
            <AutocompleteMulti
                size="sm"
                placeholder="annotations..."
                chakraStyles={{
                    placeholder: (provided) => ({
                        ...provided,
                        fontSize: 'xs',
                        fontWeight: 'normal',
                        textTransform: 'none',
                    }),
                    control: (provided, state) => ({
                        ...provided,
                        h: state.isFocused ? '100%' : '32px',
                        overflowY: 'auto',
                    }),
                    valueContainer: (provided) => ({ ...provided, height: '100%', overflowY: 'auto' }),
                    option: (provided) => ({
                        ...provided,
                        fontSize: 'xs',
                        wordBreak: 'break-all',
                        textOverflow: 'wrap',
                    }),
                    multiValue: (provided) => ({
                        ...provided,
                        fontSize: '10px',
                        textTransform: 'lowercase',
                        padding: '0px 2px',
                    }),
                    multiValueRemove: (provided) => ({
                        ...provided,
                        marginLeft: '0px',
                    }),
                    dropdownIndicator: (provided) => ({
                        ...provided,
                        padding: '0 4px',
                    }),
                }}
                onChange={handleChange}
                selectedOptions={selectedOptions}
                options={allTags}
            />
        </Box>
    );
}

export default DataTableFilterTags;
