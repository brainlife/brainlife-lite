import { Badge, Box, Card, CardBody, CardFooter, Heading, IconButton, Text, useToast } from '@chakra-ui/react';
import { Edit, Trash } from 'lucide-react';
import { useMemo, useState } from 'react';
import ConfirmationModal from '../../components/ConfirmationModal';
import useDeleteTaskById from '../../hooks/useDeleteTaskById';
import { ITask } from '../../models/Analysis.model';
import ProjectAnalysisListItemAlert, { TaskStatus } from './ProjectAnalysisListItemAlert';
import ProjectAnalysisListItemButton from './ProjectAnalysisListItemButton';
import ProjectAnalysisListItemModalEdit from './ProjectAnalysisListItemModalEdit';
import useStopTask from '../../hooks/useStopTask';

function ProjectAnalysisListItem({ _id, create_date, name, desc, status, status_msg, instance_id }: ITask) {
    const toast = useToast();
    const [confirmationModalIsOpen, setConfirmationModalIsOpen] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const { mutate, isPending } = useDeleteTaskById();
    const { mutate: stopTask } = useStopTask();

    const createdString = useMemo(() => {
        return new Date(create_date || '').toLocaleDateString();
    }, [create_date]);

    const handleDeleteTask = (ok: boolean) => {
        if (!ok || !_id || !instance_id) {
            setConfirmationModalIsOpen(false);
            return;
        }

        mutate(
            { taskId: _id, instanceId: instance_id },
            {
                onSuccess: () => {
                    toast({
                        status: 'success',
                        title: 'Task deleted',
                        position: 'top-right',
                        isClosable: true,
                    });
                    setConfirmationModalIsOpen(false);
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

    const handleCloseAndDeactivateNotebook = () => {
        if (!_id) return;
        setConfirmationModalIsOpen(false);

        stopTask(_id, {
            onSuccess: () => {
                toast({
                    status: 'success',
                    title: 'Stopping task',
                    position: 'top-right',
                    isClosable: true,
                });
            },
            onError: () => {
                toast({
                    status: 'error',
                    title: 'There was an error stopping the task',
                    position: 'top-right',
                    isClosable: true,
                });
            },
        });
    };

    return (
        <Card mb={4} variant="outline">
            <CardBody>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box display="flex" alignItems="center" mr="4">
                        <ProjectAnalysisListItemButton
                            taskId={_id}
                            status={status as TaskStatus}
                            statusMessage={status_msg}
                        />
                        <Box>
                            <Heading size="sm">{name}</Heading>
                            <Text fontSize="md" color="muted">
                                {desc}
                            </Text>
                            <Badge mt="1" padding={1} colorScheme="primary">
                                Created: {createdString}
                            </Badge>
                        </Box>
                    </Box>
                    <Box display="flex">
                        <ProjectAnalysisListItemModalEdit
                            isOpen={showEditModal}
                            taskId={_id}
                            onClose={() => setShowEditModal(false)}
                        />
                        <IconButton
                            onClick={() => setShowEditModal(true)}
                            colorScheme="orange"
                            mr="1"
                            aria-label="Edit"
                        >
                            <Edit />
                        </IconButton>
                        <ConfirmationModal
                            title="Are you sure you want to delete this analysis?"
                            modalContent={<>This action cannot be undone.</>}
                            isOpen={confirmationModalIsOpen}
                            onClose={handleDeleteTask}
                            isLoading={isPending}
                        />
                        <IconButton
                            onClick={() => setConfirmationModalIsOpen(true)}
                            colorScheme="red"
                            aria-label="Delete"
                        >
                            <Trash />
                        </IconButton>
                    </Box>
                </Box>
            </CardBody>
            <CardFooter p="0" w="100%">
                <ProjectAnalysisListItemAlert status={status as TaskStatus} status_msg={status_msg} />
            </CardFooter>
        </Card>
    );
}

export default ProjectAnalysisListItem;
