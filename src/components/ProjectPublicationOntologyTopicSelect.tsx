import AutocompleteMulti from '@/components/AutocompleteChakra/AutocompleteMultiChakra';
import { IAutocompleteBaseOption } from '@/components/AutocompleteChakra/AutocompleteChakra.types';
import { mergeOntologyTopics, ontologyTopicMatches } from '@/features/ProjectPublication/ontologyTopics';
import { IPublicationOntologyTopic } from '@/models/Publication.model';
import { Badge, Box, HStack, Text } from '@chakra-ui/react';
import { MultiValue } from 'chakra-react-select';
import { useMemo } from 'react';

const toOption = (topic: IPublicationOntologyTopic): IAutocompleteBaseOption<string> => ({
    label: topic.label,
    value: topic.id,
    data: topic,
});

function ProjectPublicationOntologyTopicSelect({
    value,
    onChange,
    isLoading = false,
}: {
    value: IPublicationOntologyTopic[];
    onChange: (topics: IPublicationOntologyTopic[]) => void;
    isLoading?: boolean;
}) {
    const options = useMemo(() => mergeOntologyTopics(value).map(toOption), [value]);

    const handleChange = (newValue: MultiValue<IAutocompleteBaseOption<string>>) => {
        onChange(newValue.map((option) => option.data as IPublicationOntologyTopic));
    };

    return (
        <AutocompleteMulti
            size="sm"
            placeholder="Search topics, ontologies, methods, or software..."
            isLoading={isLoading}
            options={options}
            selectedOptions={value.map(toOption)}
            onChange={handleChange}
            filterOption={({ data }, inputValue) =>
                ontologyTopicMatches(data.data as IPublicationOntologyTopic, inputValue)
            }
            formatLabel={(option, { context }) => {
                const topic = option.data as IPublicationOntologyTopic;
                if (context === 'value') {
                    return (
                        <HStack spacing="1">
                            {topic.category && (
                                <Badge colorScheme="green" fontSize="0.6rem">
                                    {topic.category}
                                </Badge>
                            )}
                            <Text fontSize="sm">{topic.label}</Text>
                        </HStack>
                    );
                }
                return (
                    <Box py="1">
                        <HStack spacing="2">
                            <Text fontSize="sm" fontWeight="600">
                                {topic.label}
                            </Text>
                            {topic.ontology && (
                                <Badge colorScheme="green" variant="subtle" fontSize="0.6rem">
                                    {topic.ontology}
                                </Badge>
                            )}
                        </HStack>
                        <Text fontSize="xs" color="gray.600">
                            {[topic.category, topic.description].filter(Boolean).join(' · ')}
                        </Text>
                    </Box>
                );
            }}
            chakraStyles={{
                multiValue: (provided) => ({
                    ...provided,
                    background: '#e8f7ef',
                    border: '1px solid #9bd4b7',
                }),
            }}
        />
    );
}

export default ProjectPublicationOntologyTopicSelect;
