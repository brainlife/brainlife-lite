import {
    Accordion,
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Box,
    Card,
    CardBody,
    CardHeader,
    Link as ChakraLink,
    Heading,
    IconButton,
    List,
    ListIcon,
    ListItem,
    Text,
} from '@chakra-ui/react';
import { IProjectPipeline, IProjectPipelineGroup } from '@models/Pipeline.model';
import { EditIcon, LayoutGrid } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import ProjectWorkflowAutomationsListItemEditModal from './ProjectWorkflowAutomationsListItemEditModal';

function ProjectWorkflowAutomationsListItem({
    pipeline,
    pipelineGroup,
}: {
    pipelineGroup: IProjectPipelineGroup;
    pipeline: IProjectPipeline;
}) {
    const { items = [], name, id } = pipelineGroup;
    const [openEditModal, setOpenEditModal] = useState(false);

    return (
        <Card variant="outline" borderRadius="0" my="2">
            <CardHeader paddingBottom="0" p="4">
                <Box display="flex" justifyContent="space-between" alignItems="center">
                    <ChakraLink as={Link} to={id}>
                        <Heading color="primary" size="sm">
                            {name}
                        </Heading>
                    </ChakraLink>
                    <ProjectWorkflowAutomationsListItemEditModal
                        pipeline={pipeline}
                        onClose={() => setOpenEditModal(false)}
                        isOpen={openEditModal}
                        pipelineGroup={pipelineGroup}
                    />
                    <IconButton
                        colorScheme="secondary"
                        aria-label="edit"
                        size="sm"
                        onClick={() => setOpenEditModal(true)}
                        icon={<EditIcon size="20" />}
                    />
                </Box>
            </CardHeader>
            <CardBody p="4">
                <Box>
                    <Accordion allowToggle>
                        <AccordionItem>
                            <Heading size="sm">
                                <AccordionButton>
                                    Apps ({items.length})
                                    <AccordionIcon marginLeft="auto" />
                                </AccordionButton>
                            </Heading>
                            <AccordionPanel>
                                <List>
                                    {items.length === 0 && <Text color="warning">No apps</Text>}
                                    {items.map((app) => (
                                        <ListItem key={app.id} mb="1">
                                            <ListIcon color="primary" as={LayoutGrid} />
                                            <ChakraLink color="primary">{app.rule?.name || ''}</ChakraLink>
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
