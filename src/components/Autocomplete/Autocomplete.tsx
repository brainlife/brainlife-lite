import { Box, FormControl } from '@chakra-ui/react';
import {
    ActionMeta,
    FormatOptionLabelMeta,
    GroupBase,
    MultiValue,
    Select,
    SelectComponentsConfig,
} from 'chakra-react-select';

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
    components,
    isInvalid,
}: {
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
}) {
    return (
        <Box>
            <FormControl>
                <Select
                    isMulti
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

export default Autocomplete;
