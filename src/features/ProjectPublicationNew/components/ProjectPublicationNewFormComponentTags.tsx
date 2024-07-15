import { FormControl, Heading, Text } from '@chakra-ui/react';
import { memo } from 'react';
import ProjectPublicationSelectTags from '@components/ProjectPublicationSelectTags';

function ProjectPublicationNewFormComponentTags({
    value,
    onChange,
}: {
    value: string[];
    onChange: (values: string[]) => void;
}) {
    return (
        <FormControl mt="4">
            <Heading size="sm" color="primary.400">
                Publication Tags
            </Heading>
            <Text mb="2" fontSize="sm" color="muted">
                Add tags to organize your publications, and help others find them.
            </Text>
            <ProjectPublicationSelectTags
                selectedTags={value || []}
                onChange={(value) => onChange(value.map((tag) => tag.value))}
                isLoading={false}
            />
        </FormControl>
    );
}

const Memoized = memo(ProjectPublicationNewFormComponentTags);

export default Memoized;
