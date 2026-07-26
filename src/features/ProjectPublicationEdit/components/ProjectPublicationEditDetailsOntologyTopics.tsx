import ProjectPublicationOntologyTopicSelect from '@/components/ProjectPublicationOntologyTopicSelect';
import { publicationQueries } from '@/hooks/publicationQueries';
import useUpdatePublicationById from '@/hooks/useUpdatePublicationById';
import { IPublicationOntologyTopic } from '@/models/Publication.model';
import { Box, useToast } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

function ProjectPublicationEditDetailsOntologyTopics() {
    const toast = useToast();
    const { publicationId } = useParams<{ publicationId: string }>();
    const { data: publication } = useQuery(publicationQueries.detail(publicationId));
    const { mutate, isPending } = useUpdatePublicationById();
    const [selectedTopics, setSelectedTopics] = useState<IPublicationOntologyTopic[]>([]);

    useEffect(() => {
        setSelectedTopics(publication?.ontologyTopics || []);
    }, [publication?.ontologyTopics]);

    const handleChange = (ontologyTopics: IPublicationOntologyTopic[]) => {
        const previousTopics = selectedTopics;
        setSelectedTopics(ontologyTopics);
        mutate(
            {
                _id: publication?._id || publicationId,
                ontologyTopics,
            },
            {
                onSuccess: () => {
                    toast({
                        title: 'Updated ontology topics',
                        status: 'success',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
                onError: () => {
                    setSelectedTopics(previousTopics);
                    toast({
                        title: 'There was an error updating ontology topics',
                        status: 'error',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
            }
        );
    };

    return (
        <Box>
            <ProjectPublicationOntologyTopicSelect
                value={selectedTopics}
                isLoading={isPending}
                onChange={handleChange}
            />
        </Box>
    );
}

export default ProjectPublicationEditDetailsOntologyTopics;
