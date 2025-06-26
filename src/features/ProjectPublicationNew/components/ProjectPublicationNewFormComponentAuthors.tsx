import { FormControl, FormErrorMessage, Heading } from '@chakra-ui/react';
import { memo } from 'react';
import AutocompleteSelectUsers from '@/components/AutocompleteChakra/AutocompleteSelectUsersChakra';

function ProjectPublicationNewFormComponentAuthors({
    value,
    onChange,
    isInvalid,
    errorMessage,
}: {
    value: string[];
    onChange: (userSubs: string[]) => void;
    isInvalid: boolean;
    errorMessage?: string;
}) {
    return (
        <FormControl mt="4" isInvalid={isInvalid} w="100%">
            <Heading size="sm" color="primary.400" mb="2">
                Authors <span style={{ color: 'red' }}>*</span>
            </Heading>
            <AutocompleteSelectUsers
                isInvalid={isInvalid}
                selectedOptions={value || []}
                onChange={(values) => {
                    onChange(values.map((user) => user.value.sub?.toString() || ''));
                }}
            />
            <FormErrorMessage>{errorMessage}</FormErrorMessage>
        </FormControl>
    );
}

const Memoized = memo(ProjectPublicationNewFormComponentAuthors);

export default Memoized;
