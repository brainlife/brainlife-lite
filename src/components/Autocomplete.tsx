import { Box, FormControl } from '@chakra-ui/react';
import { ActionMeta, FormatOptionLabelMeta, MultiValue, Select } from 'chakra-react-select';

export interface IAutocompleteBaseOption<T> {
    value: T;
    label: string;
    isFixed?: boolean;
    isDisabled?: boolean;
}

function Autocomplete<T>({
    onChange,
    selectedOptions,
    options,
    placeholder = 'select',
    formatLabel,
    isLoading,
    isDisabled,
}: {
    options: IAutocompleteBaseOption<T>[];
    selectedOptions: IAutocompleteBaseOption<T>[];
    onChange: (
        newValue: MultiValue<IAutocompleteBaseOption<T>>,
        actionMeta: ActionMeta<IAutocompleteBaseOption<T>>
    ) => void;
    isLoading?: boolean;
    isDisabled?: boolean;
    formatLabel?:
        | ((
              data: IAutocompleteBaseOption<T>,
              formatOptionLabelMeta: FormatOptionLabelMeta<IAutocompleteBaseOption<T>>
          ) => React.ReactNode)
        | undefined;
    placeholder?: string;
}) {
    return (
        <Box>
            <FormControl>
                <Select
                    isMulti
                    placeholder={placeholder}
                    value={selectedOptions}
                    isClearable={false}
                    onChange={onChange}
                    options={options}
                    closeMenuOnSelect
                    isLoading={isLoading}
                    isDisabled={isDisabled}
                    formatOptionLabel={formatLabel}
                />
            </FormControl>
        </Box>
    );
}

export default Autocomplete;

/**
 *
 */
