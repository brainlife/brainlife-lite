import ConfirmationModal from '@/components/ConfirmationModal';
import useDeletePipelineGroup, { PIPELINE_ERRORS } from '@/hooks/useDeletePipelineGroup';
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
    useToast,
} from '@chakra-ui/react';
import BLEditableText from '@components/BLEditable/BLEditableText';
import useUpdatePipelineGroupById from '@hooks/useUpdatePipelineGroupById';
import { IProjectPipeline, IProjectPipelineGroup } from '@models/Pipeline.model';
import { LayoutGrid, TrashIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

function ProjectWorkflowAutomationsListItem({
    pipeline,
    pipelineGroup,
}: {
    pipelineGroup: IProjectPipelineGroup;
    pipeline: IProjectPipeline;
}) {
    const { items = [], name = '', id } = pipelineGroup;
    const toast = useToast();
    const { projectId } = useParams<{ projectId: string }>();
    const { mutate: deletePipelineGroup, isPending: deleteIsPending } = useDeletePipelineGroup(projectId);
    const { mutate: updatePipelineGroup, isPending: updateIsPending } = useUpdatePipelineGroupById();
    const [confirmationIsOpen, setConfirmationIsOpen] = useState(false);
    const [newName, setNewName] = useState('');

    useEffect(() => {
        setNewName(name);
    }, [name]);

    const handleSave = (valToSave: string) => {
        if (!pipeline.items || pipeline.items.length === 0) return;
        if (!projectId) return;

        const updatedPipelineGroup: IProjectPipelineGroup = {
            ...pipelineGroup,
            name: valToSave,
        };

        updatePipelineGroup(
            {
                projectId,
                pipelineGroup: updatedPipelineGroup,
                pipeline,
            },
            {
                onSuccess: () => {
                    toast({
                        status: 'success',
                        title: 'Pipeline name updated',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
                onError: () => {
                    toast({
                        status: 'error',
                        title: 'There was an error',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
            }
        );
    };

    const handleCloseAndDeletePipelineGroup = (ok: boolean) => {
        if (ok && projectId && id) {
            deletePipelineGroup(id, {
                onSuccess: () => {
                    toast({
                        status: 'success',
                        title: 'Pipeline deleted',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
                onError: (err) => {
                    let message = '';
                    switch (err.message as PIPELINE_ERRORS) {
                        case PIPELINE_ERRORS.NOT_EMPTY:
                            message = 'Pipeline group is not empty';
                            break;
                        default:
                            message = 'There was an error';
                    }
                    toast({
                        status: 'error',
                        title: message,
                        position: 'top-right',
                        isClosable: true,
                    });
                },
                onSettled: () => {
                    setConfirmationIsOpen(false);
                },
            });
        } else {
            setConfirmationIsOpen(false);
        }
    };

    return (
        <Card variant="outline" borderRadius="0" my="2">
            <CardHeader paddingBottom="0" px="4" py="2">
                <Box display="flex" justifyContent="space-between" alignItems="start">
                    <BLEditableText
                        valueToEdit={newName}
                        isLoading={updateIsPending}
                        onSave={handleSave}
                        onChange={setNewName}
                        CustomPreview={
                            <ChakraLink as={Link} to={id}>
                                <Heading color="primary" size="sm">
                                    {name}
                                </Heading>
                            </ChakraLink>
                        }
                    />
                    <ConfirmationModal
                        isLoading={deleteIsPending}
                        title="Are you sure you want to delete this pipeline?"
                        modalContent={<>This action cannot be reversed.</>}
                        isOpen={confirmationIsOpen}
                        onClose={handleCloseAndDeletePipelineGroup}
                    />
                    <IconButton
                        onClick={() => setConfirmationIsOpen(true)}
                        size="sm"
                        ml="2"
                        aria-label="delete"
                        colorScheme="red"
                        icon={<TrashIcon size="22" />}
                    />
                </Box>
            </CardHeader>
            <CardBody px="4" py="2">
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
