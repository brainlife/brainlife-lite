import {
    Accordion,
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Badge,
    Box,
    Card,
    CardBody,
    CardHeader,
    Heading,
    Link as ChakraLink,
    Text,
} from '@chakra-ui/react';
import { useMemo } from 'react';
import { IPublication } from '../../hooks/useGetPublications';
import Datatype from '../../components/Datatype';
import { Link } from 'react-router-dom';

function ProjectPublicationListItem({ id, name, doi, create_date, description, releases, isRemoved }: IPublication) {
    const createdString = useMemo(() => {
        return new Date(create_date).toLocaleDateString();
    }, [create_date]);

    return (
        <Card mb="6" bgColor={isRemoved ? '#ffdeda' : 'white'}>
            <CardHeader>
                <Link to={id}>
                    <Heading as={ChakraLink} color={isRemoved ? 'darkred' : 'primary'} size="md">
                        {isRemoved && (
                            <Badge colorScheme="secondary" mr="2" p="2">
                                Removed
                            </Badge>
                        )}
                        {name}
                    </Heading>
                </Link>
                <Text my="1" color="muted">
                    {description}
                </Text>
                <Box mt="1">
                    <Badge mr="1" colorScheme="primary" padding="1">
                        DOI: {doi}
                    </Badge>
                    <Badge padding="1">Created: {createdString}</Badge>
                </Box>
            </CardHeader>
            <CardBody padding={0}>
                <Box>
                    <Accordion allowMultiple defaultIndex={[releases.length - 1]}>
                        {releases.map((release, index) => (
                            <AccordionItem key={release.id}>
                                <AccordionButton padding="0.5rem 1.2rem">
                                    <Heading display="flex" alignItems="center" mr="2" size="md">
                                        Release {index + 1}
                                    </Heading>
                                    <Box>
                                        <Badge colorScheme="teal" p="1" m="1">
                                            {release.numSubjects} subjects
                                        </Badge>
                                        <Badge colorScheme="blue" m="1" p="1">
                                            {release.size}
                                        </Badge>
                                    </Box>
                                    <AccordionIcon marginLeft="auto" />
                                </AccordionButton>
                                <AccordionPanel>
                                    <Box>
                                        {release.notebook && (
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
                                        )}
                                        <Box>
                                            <Heading size="sm" mb="1">
                                                Datatypes
                                            </Heading>
                                            {release.datatypes.map((dataType) => (
                                                <Box key={dataType._id}>
                                                    <Datatype
                                                        supportsJupyterNotebook={Math.random() > 0.5}
                                                        name={dataType.name}
                                                        datatypeTags={dataType._datatype_tags || []}
                                                    />
                                                </Box>
                                            ))}
                                        </Box>
                                    </Box>
                                </AccordionPanel>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </Box>
            </CardBody>
        </Card>
    );
}

export default ProjectPublicationListItem;
