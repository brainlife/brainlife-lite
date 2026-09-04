import ProjectPublicationOntologyTopicSelect from '@/components/ProjectPublicationOntologyTopicSelect';
import { IPublicationOntologyTopic } from '@/models/Publication.model';
import { FormControl, Heading, Text } from '@chakra-ui/react';
import { memo } from 'react';

function ProjectPublicationNewFormComponentOntologyTopics({
    value,
    onChange,
}: {
    value: IPublicationOntologyTopic[];
    onChange: (topics: IPublicationOntologyTopic[]) => void;
}) {
    return (
        <FormControl mt="4">
            <Heading size="sm" color="primary.400">
                Topics &amp; Ontology Tags
            </Heading>
            <Text mb="2" fontSize="sm" color="muted">
                Add structured topics that describe this publication&apos;s content, methods, and scope.
            </Text>
            <ProjectPublicationOntologyTopicSelect value={value} onChange={onChange} />
        </FormControl>
    );
}

export default memo(ProjectPublicationNewFormComponentOntologyTopics);
