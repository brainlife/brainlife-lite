import { FormControl } from '@chakra-ui/react';
import {
    ActionMeta,
    AsyncSelect,
    FormatOptionLabelMeta,
    GroupBase,
    MultiValue,
    SelectComponentsConfig,
} from 'chakra-react-select';

function AutocompleteAsync<T>({
    onChange,
    selectedOptions,
    getOptionsRequest,
    isInvalid = false,
    isDisabled = false,
    isClearable = false,
    isLoading = false,
    formatLabel,
    components,
}: {
    getOptionsRequest: (userInput: string) => Promise<T[]>;
    selectedOptions: T[];
    onChange: (newValue: MultiValue<T>, actionMeta: ActionMeta<T>) => void;
    isInvalid?: boolean;
    isDisabled?: boolean;
    isClearable?: boolean;
    isLoading?: boolean;
    formatLabel?: ((data: T, formatOptionLabelMeta: FormatOptionLabelMeta<T>) => React.ReactNode) | undefined;
    components?: Partial<SelectComponentsConfig<T, true, GroupBase<T>>>;
}) {
    const promiseOptions = (userInput: string) => getOptionsRequest(userInput);

    return (
        <FormControl isInvalid={isInvalid} w="100%">
            <AsyncSelect<T, true, GroupBase<T>>
                isMulti
                isDisabled={isDisabled}
                chakraStyles={{
                    container: (provided) => ({
                        ...provided,
                        backgroundColor: 'currBgColor',
                    }),
                }}
                isLoading={isLoading}
                isClearable={isClearable}
                name="users"
                noOptionsMessage={({ inputValue }) =>
                    !inputValue ? 'Start typing to search for users' : `No results found for "${inputValue}"`
                }
                value={selectedOptions}
                menuPortalTarget={document.body}
                onChange={onChange}
                loadOptions={promiseOptions}
                formatOptionLabel={formatLabel}
                components={components}
            />
        </FormControl>
    );
}

export default AutocompleteAsync;
