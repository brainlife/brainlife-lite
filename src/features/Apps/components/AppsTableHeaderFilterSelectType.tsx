import { IAutocompleteBaseOption } from '@/components/AutocompleteChakra/AutocompleteChakra.types';
import AutocompleteSingle from '@/components/AutocompleteChakra/AutocompleteSingleChakra';
import { appQueries } from '@/hooks/appQueries';
import { Box, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { SingleValue } from 'chakra-react-select';
import { useMemo } from 'react';

function AppsTableHeaderFilterSelectType({
    value,
    onChange,
}: {
    value: string;
    onChange: (datatypes: string | null) => void;
}) {
    const { data, isLoading, isError } = useQuery(appQueries.list());
    const appTypes = useMemo(() => {
        if (!data) return [];
        const distinctTags = new Set<string>();
        for (const app of data) {
            if (distinctTags.has(app.appType)) continue;
            distinctTags.add(app.appType);
        }
        return Array.from(distinctTags);
    }, [data]);

    const options = useMemo(() => {
        return appTypes.map((appType) => ({
            label: appType,
            value: appType,
        }));
    }, [appTypes]);

    const handleChange = (newValue: SingleValue<IAutocompleteBaseOption<string>>) => {
        onChange(newValue ? newValue.value : null);
    };

    if (isError) {
        return (
            <Text color="warning" fontSize="xs">
                There was an error getting apps
            </Text>
        );
    }

    const selectedValue = value ? { label: value, value: value } : undefined;

    return (
        <Box bgColor="currBgColor">
            <AutocompleteSingle
                size="sm"
                chakraStyles={{
                    placeholder: (provided) => ({
                        ...provided,
                        fontSize: 'xs',
                        fontWeight: 'normal',
                        textTransform: 'lowercase',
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
                    singleValue: (provided) => ({
                        ...provided,
                        fontSize: '10px',
                        textTransform: 'lowercase',
                        padding: '0px 2px',
                    }),
                    dropdownIndicator: (provided) => ({
                        ...provided,
                        padding: '0 4px',
                    }),
                }}
                onChange={handleChange}
                isClearable
                isLoading={isLoading}
                placeholder="type..."
                selectedOption={selectedValue ?? null}
                options={options}
            />
        </Box>
    );
}

export default AppsTableHeaderFilterSelectType;
