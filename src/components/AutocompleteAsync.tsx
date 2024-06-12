import { Box, FormControl } from '@chakra-ui/react';
import { ActionMeta, AsyncSelect, GroupBase, MultiValue, OptionBase } from 'chakra-react-select';

function AutocompleteAsync<T>({
    onChange,
    selectedOptions,
    getOptionsRequest,
}: {
    getOptionsRequest: (userInput: string) => Promise<T[]>;
    selectedOptions: T[];
    onChange: (newValue: MultiValue<T>, actionMeta: ActionMeta<T>) => void;
}) {
    const promiseOptions = (userInput: string) => getOptionsRequest(userInput);

    return (
        <Box>
            <FormControl>
                <AsyncSelect<T, true, GroupBase<T>>
                    isMulti
                    name="colors"
                    placeholder="Select some colors..."
                    value={selectedOptions}
                    menuPortalTarget={document.body}
                    onChange={onChange}
                    loadOptions={promiseOptions}
                />
            </FormControl>
        </Box>
    );
}

export default AutocompleteAsync;

/**
 *
 */
