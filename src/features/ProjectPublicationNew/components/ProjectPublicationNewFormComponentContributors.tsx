import { FormControl, Heading } from '@chakra-ui/react';
import { memo } from 'react';
import AutocompleteSelectUsers from '@/components/AutocompleteChakra/AutocompleteSelectUsersChakra';

function ProjectPublicationNewFormComponentContributors({
    value,
    onChange,
}: {
    value: string[];
    onChange: (userSubs: string[]) => void;
}) {
    return (
        <FormControl mt="4">
            <Heading size="sm" color="primary.400" mb="2">
                Contributors
            </Heading>
            <AutocompleteSelectUsers
                selectedOptions={value || []}
                onChange={(values) => {
                    onChange(values.map((user) => user.value.sub?.toString() || ''));
                }}
            />
        </FormControl>
    );
}

const Memoized = memo(ProjectPublicationNewFormComponentContributors);

export default Memoized;
