import { Box, FormControl } from '@chakra-ui/react';
import {
    ActionMeta,
    ChakraStylesConfig,
    FormatOptionLabelMeta,
    GroupBase,
    Select,
    SelectComponentsConfig,
    SingleValue,
} from 'chakra-react-select';
import { IAutocompleteBaseOption } from './AutocompleteChakra.types';
import React from 'react';

export interface IAutocompleteSingle<T> {
    options: IAutocompleteBaseOption<T>[];
    selectedOption: IAutocompleteBaseOption<T> | null;
    onChange: (
        newValue: SingleValue<IAutocompleteBaseOption<T>>,
        actionMeta: ActionMeta<IAutocompleteBaseOption<T>>
    ) => void;
    isClearable?: boolean;
    isLoading?: boolean;
    isDisabled?: boolean;
    isInvalid?: boolean;
    formatLabel?:
        | ((
              data: IAutocompleteBaseOption<T>,
              formatOptionLabelMeta: FormatOptionLabelMeta<IAutocompleteBaseOption<T>>
          ) => React.ReactNode)
        | undefined;
    placeholder?: React.ReactNode;
    chakraStyles?: ChakraStylesConfig<IAutocompleteBaseOption<T>, false, GroupBase<IAutocompleteBaseOption<T>>>;
    size?: 'sm' | 'md' | 'lg';
    components?: Partial<
        SelectComponentsConfig<IAutocompleteBaseOption<T>, false, GroupBase<IAutocompleteBaseOption<T>>>
    >;
    noOptionsMessage?: string;
    filterOption?:
        | ((
              option: {
                  label: string;
                  value: string;
                  data: IAutocompleteBaseOption<T>;
              },
              inputValue: string
          ) => boolean)
        | null
        | undefined;
}

function AutocompleteSingle<T>({
    onChange,
    selectedOption,
    options,
    placeholder,
    formatLabel,
    isLoading,
    isDisabled,
    isInvalid,
    size,
    isClearable = false,
    chakraStyles,
    components,
    filterOption,
    noOptionsMessage = 'No options',
}: IAutocompleteSingle<T>) {
    return (
        <Box>
            <FormControl>
                <Select
                    components={components}
                    styles={{
                        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                    }}
                    chakraStyles={chakraStyles}
                    size={size}
                    isInvalid={isInvalid}
                    filterOption={filterOption}
                    menuPortalTarget={document.body}
                    placeholder={placeholder}
                    value={selectedOption}
                    isClearable={isClearable}
                    onChange={onChange}
                    options={options}
                    closeMenuOnSelect
                    isLoading={isLoading}
                    isDisabled={isDisabled}
                    formatOptionLabel={formatLabel}
                    noOptionsMessage={() => <>{noOptionsMessage}</>}
                />
            </FormControl>
        </Box>
    );
}

export default AutocompleteSingle;
