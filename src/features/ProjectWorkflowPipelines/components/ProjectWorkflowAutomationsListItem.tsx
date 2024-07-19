import {
    Card,
    CardBody,
    CardHeader,
    Box,
    Heading,
    Text,
    List,
    ListItem,
    ListIcon,
    Accordion,
    AccordionItem,
    AccordionButton,
    AccordionIcon,
    AccordionPanel,
    Link as ChakraLink,
} from '@chakra-ui/react';
import { IPipeline } from '@hooks/useGetPipelines';
import { LayoutGrid } from 'lucide-react';
import { Link } from 'react-router-dom';

function ProjectWorkflowAutomationsListItem({ _id, name, description, apps }: IPipeline) {
    return (
        <Card mb="2" variant="outline">
            <CardHeader paddingBottom="0" p="4">
                <Box>
                    <ChakraLink as={Link} to={_id}>
                        <Heading color="primary" size="sm">
                            {name}
                        </Heading>
                    </ChakraLink>
                </Box>
                <Text color="muted">{description}</Text>
            </CardHeader>
            <CardBody p="4">
                <Box>
                    <Accordion allowToggle>
                        <AccordionItem>
                            <Heading size="sm">
                                <AccordionButton>
                                    Apps ({apps.length})
                                    <AccordionIcon marginLeft="auto" />
                                </AccordionButton>
                            </Heading>
                            <AccordionPanel>
                                <List>
                                    {apps.length === 0 && <Text color="warning">No apps</Text>}
                                    {apps.map((app) => (
                                        <ListItem key={app._id} mb="1">
                                            <ListIcon color="primary" as={LayoutGrid} />
                                            <ChakraLink color="primary">{app.name}</ChakraLink>
                                        </ListItem>
                                    ))}
                                </List>
                            </AccordionPanel>
                        </AccordionItem>
                    </Accordion>
                </Box>
            </CardBody>
        </Card>
    );
}

export default ProjectWorkflowAutomationsListItem;
