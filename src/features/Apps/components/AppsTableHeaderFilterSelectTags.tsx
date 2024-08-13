import useGetApps from '@/hooks/useGetApps';
import { Box } from '@chakra-ui/react';
import Autocomplete, { IAutocompleteBaseOption } from '@components/Autocomplete/Autocomplete';
import { MultiValue } from 'chakra-react-select';
import { useMemo } from 'react';

function AppsTableHeaderFilterSelectTags({ value, onChange }: { value: string[]; onChange: (vals: string[]) => void }) {
    const { data } = useGetApps();

    const allTags = useMemo(() => {
        if (!data) return [];

        const distinctTags = new Set<string>();

        for (const app of data) {
            for (const tag of app.tags ?? []) {
                if (distinctTags.has(tag)) continue;
                distinctTags.add(tag);
            }
        }
        return Array.from(distinctTags)
            .sort()
            .map((x) => ({ value: x, label: x }));
    }, [data]);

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
        <Box position="sticky">
            <Box bgColor="currBgColor" position="relative" maxW="120px">
                <Autocomplete
                    size="sm"
                    placeholder="select tags..."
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
                        valueContainer: (provided) => ({
                            ...provided,
                            height: '100%',
                            overflowY: 'auto',
                            bgColor: 'currBgColor',
                        }),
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
                    }}
                    onChange={handleChange}
                    selectedOptions={selectedOptions}
                    options={allTags}
                />
            </Box>
        </Box>
    );
}

export default AppsTableHeaderFilterSelectTags;
