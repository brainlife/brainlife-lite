import ConfirmationModal from '@/components/ConfirmationModal';
import useDeletePlayground, { PIPELINE_ERRORS } from '@/hooks/useDeletePlayground';
import useUpdatePipelineGroupById from '@/hooks/useUpdatePipelineGroupById';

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
    Text,
    useToast,
} from '@chakra-ui/react';
import BLEditableText from '@components/BLEditable/BLEditableText';
import { IProjectPipeline, IProjectPipelinePlayground } from '@models/Pipeline.model';
import { TrashIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

function ProjectWorkflowPlaygroundListItem({
    pipeline,
    playground,
}: {
    playground: IProjectPipelinePlayground;
    pipeline: IProjectPipeline;
}) {
    const { playgroundItems = [], name = '', _id } = playground;
    const toast = useToast();
    const { projectId } = useParams<{ projectId: string }>();
    const { mutate: deletePipelineGroup, isPending: deleteIsPending } = useDeletePlayground(projectId);
    const { mutate: updatePipelineGroup, isPending: updateIsPending } = useUpdatePipelineGroupById();
    const [confirmationIsOpen, setConfirmationIsOpen] = useState(false);
    const [newName, setNewName] = useState('');

    useEffect(() => {
        setNewName(name);
    }, [name]);

    const handleSave = (valToSave: string) => {
        if (!pipeline || !pipeline.playgroundConfig?.playgrounds || pipeline.playgroundConfig.playgrounds.length === 0)
            return;
        if (!projectId) return;

        const updatedPlayground: IProjectPipelinePlayground = {
            ...playground,
            name: valToSave,
        };

        updatePipelineGroup(
            {
                projectId,
                playground: updatedPlayground,
                pipeline,
            },
            {
                onSuccess: () => {
                    toast({
                        status: 'success',
                        title: 'Playground name updated',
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
        if (ok && projectId && _id) {
            deletePipelineGroup(_id, {
                onSuccess: () => {
                    toast({
                        status: 'success',
                        title: 'Playground deleted',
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
                            <ChakraLink as={Link} to={_id}>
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
                                    Apps ({playgroundItems.length})
                                    <AccordionIcon marginLeft="auto" />
                                </AccordionButton>
                            </Heading>
                            <AccordionPanel>
                                <List>
                                    {playgroundItems.length === 0 && <Text color="warning">No apps</Text>}
                                    {/* {playgroundItems.map((app) => (
                                        <ListItem key={app.id} mb="1">
                                            <ListIcon color="primary" as={LayoutGrid} />
                                            <ChakraLink color="primary">{app.rule?.name || ''}</ChakraLink>
                                        </ListItem>
                                    ))} */}
                                </List>
                            </AccordionPanel>
                        </AccordionItem>
                    </Accordion>
                </Box>
            </CardBody>
        </Card>
    );
}

export default ProjectWorkflowPlaygroundListItem;
