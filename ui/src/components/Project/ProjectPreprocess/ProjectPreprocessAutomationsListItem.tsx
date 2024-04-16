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
import { IPipeline } from '../../../hooks/useGetPipelines';
import { LayoutGrid } from 'lucide-react';
import { Link } from 'react-router-dom';

function ProjectPreprocessAutomationsListItem({ _id, name, description, apps }: IPipeline) {
    return (
        <Card mb="2">
            <CardHeader paddingBottom="0">
                <Box display="flex" justifyContent="space-between">
                    <ChakraLink as={Link} to={_id}>
                        <Heading color="primary" size="md">
                            {name}
                        </Heading>
                    </ChakraLink>
                    <div>TODO: put jobs statuses here</div>
                </Box>
                <Text color="muted">{description}</Text>
            </CardHeader>
            <CardBody>
                <Box>TOOD: initial input (DWI) ==={'>'} output(s) (Processed ABCXYZ)</Box>
                <Box>
                    <Accordion allowToggle>
                        <AccordionItem>
                            <Heading size="sm">
                                <AccordionButton py="3">
                                    Apps
                                    <AccordionIcon />
                                </AccordionButton>
                            </Heading>
                            <AccordionPanel>
                                <List>
                                    {apps.length === 0 && <Text color="warning">No apps</Text>}
                                    {apps.map((app) => (
                                        <ListItem mb="1">
                                            <ListIcon as={LayoutGrid} />
                                            {app.name}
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

export default ProjectPreprocessAutomationsListItem;

// description: string;
// apps: {
//     _id: string;
//     name: string;
//     desc: string;
//     inputs: unknown[];
//     outputs: unknown[];
// }[];

/**
 * 1） PUT A SUMMARY OF THE OVERALL PIPELINES AS A FLOWCHART IN THE AUTOMATIONS PAGE SO WE CAN SEE HOW THE PIPELINES INTERACT WITH EACH OTHER
 * 2） FINISH THE FLOWCHART FOR THE AUTOMATION. USE DAGRE FOR LAYOUT
 */
