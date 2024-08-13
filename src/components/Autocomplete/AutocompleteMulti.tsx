import { Box, FormControl } from '@chakra-ui/react';
import {
    ActionMeta,
    ChakraStylesConfig,
    FormatOptionLabelMeta,
    GroupBase,
    MultiValue,
    Select,
    SelectComponentsConfig,
} from 'chakra-react-select';
import { IAutocompleteBaseOption } from './Autocomplete.types';

export interface IAutocompleteMulti<T> {
    options: IAutocompleteBaseOption<T>[];
    selectedOptions: IAutocompleteBaseOption<T>[];
    onChange: (
        newValue: MultiValue<IAutocompleteBaseOption<T>>,
        actionMeta: ActionMeta<IAutocompleteBaseOption<T>>
    ) => void;
    isLoading?: boolean;
    components?: Partial<
        SelectComponentsConfig<IAutocompleteBaseOption<T>, true, GroupBase<IAutocompleteBaseOption<T>>>
    >;
    isDisabled?: boolean;
    isInvalid?: boolean;
    formatLabel?:
        | ((
              data: IAutocompleteBaseOption<T>,
              formatOptionLabelMeta: FormatOptionLabelMeta<IAutocompleteBaseOption<T>>
          ) => React.ReactNode)
        | undefined;
    placeholder?: string;
    chakraStyles?: ChakraStylesConfig<IAutocompleteBaseOption<T>, true, GroupBase<IAutocompleteBaseOption<T>>>;
    size?: 'sm' | 'md' | 'lg';
}

function AutocompleteMulti<T>({
    onChange,
    selectedOptions,
    options,
    placeholder = 'select',
    formatLabel,
    isLoading,
    isDisabled,
    components,
    isInvalid,
    chakraStyles,
    size,
}: IAutocompleteMulti<T>) {
    return (
        <Box>
            <FormControl>
                <Select
                    styles={{
                        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                    }}
                    chakraStyles={chakraStyles}
                    isMulti
                    size={size}
                    isInvalid={isInvalid}
                    menuPortalTarget={document.body}
                    placeholder={placeholder}
                    value={selectedOptions}
                    isClearable={false}
                    onChange={onChange}
                    options={options}
                    closeMenuOnSelect
                    isLoading={isLoading}
                    isDisabled={isDisabled}
                    formatOptionLabel={formatLabel}
                    components={components}
                />
            </FormControl>
        </Box>
    );
}

export default AutocompleteMulti;
