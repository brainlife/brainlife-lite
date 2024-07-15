import {
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Badge,
    Box,
    Heading,
    Text,
} from '@chakra-ui/react';
import { useMemo } from 'react';
import { IPublicationRelease } from '@models/Publication.model';
import ProjectPublicationReleaseSetListItem from '@features/ProjectPublication/components/ProjectPublicationReleaseSetListItem';

function ProjectPublicationReleaseListItem({
    create_date,
    name,
    subjects = 0,
    sessions = 0,
    sets = [],
}: IPublicationRelease) {
    const releasedDate = useMemo(() => {
        return new Date(create_date || '').toLocaleDateString();
    }, [create_date]);

    return (
        <AccordionItem>
            <AccordionButton padding="0.5rem 1.2rem">
                <Heading display="flex" alignItems="center" mr="2" size="sm" color="primary.600">
                    Release {name}
                </Heading>
                <Box marginLeft="auto">
                    <Badge colorScheme="primary" mr="1">
                        Released: {releasedDate}
                    </Badge>
                    <Badge mr="1" colorScheme="teal">
                        {subjects} subjects
                    </Badge>
                    <Badge colorScheme="teal">{sessions} sessions</Badge>
                </Box>
                <AccordionIcon />
            </AccordionButton>
            <AccordionPanel>
                <Box ml="1">
                    {sets.length === 0 && (
                        <Text color="warning" fontSize="sm">
                            No data for this release
                        </Text>
                    )}
                    {sets.map((set) => (
                        <Box key={set?._id} mb="1">
                            <ProjectPublicationReleaseSetListItem {...set} />
                        </Box>
                    ))}
                    {/* {release.notebook && (
                        <Box>
                            <Heading size="sm" mb="1">
                                Analysis
                            </Heading>
                            <Card bgColor="#f0f0f0" my="2" mb="4">
                                <CardBody>
                                    <ChakraLink>
                                        <Heading color="primary" mb="1" size="sm">
                                            {release.notebook?.name}
                                        </Heading>
                                    </ChakraLink>
                                    <Text mb="1" color="muted">
                                        {release.notebook?.description}
                                    </Text>
                                    <Badge p="1" mr="2" colorScheme="orange">
                                        Notebook
                                    </Badge>
                                    <Badge p="1" mr="2" colorScheme="cyan">
                                        brainlife/ga-python:lab328-dipy141-pybrainlife-1.0
                                    </Badge>
                                    <Badge p="1" colorScheme="teal">
                                        Created: {release.notebook?.create_date}
                                    </Badge>
                                </CardBody>
                            </Card>
                        </Box>
                    )} */}
                </Box>
            </AccordionPanel>
        </AccordionItem>
    );
}

export default ProjectPublicationReleaseListItem;
