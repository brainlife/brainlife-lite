import {
    Alert,
    AlertIcon,
    Badge,
    Box,
    Button,
    Card,
    CardBody,
    CardHeader,
    Code,
    Heading,
    IconButton,
    Spinner,
    Text,
} from '@chakra-ui/react';
import { Edit, PlayCircleIcon, StopCircleIcon, Trash } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ITask } from '../../models/Analysis.model';
import ProjectAnalysisListItemModalEdit from './ProjectAnalysisListItemModalEdit';

function ProjectAnalysisListItem(props: ITask & { onOpenJupyterNotebook: (task: ITask) => void }) {
    const { onOpenJupyterNotebook, ...rest } = props;
    const { _id, create_date, name, desc, status, status_msg } = rest;

    const [showEditModal, setShowEditModal] = useState(false);
    const alertStatus = useMemo(() => {
        switch (status) {
            case 'failed':
                return 'error';
            case 'running':
                return 'success';
            case 'requested':
            case 'stopped':
            case 'stop_requested':
            default:
                return 'info';
        }
    }, [status]);

    const color = useMemo(() => {
        switch (status) {
            case 'failed':
                return 'red';
            case 'running':
                return 'green';
            case 'requested':
                return 'blue';
            case 'stopped':
                return 'green';
            default:
                return 'blue';
        }
    }, [status]);

    const buttonText = useMemo(() => {
        switch (status) {
            case 'failed':
                return 'Retry';
            case 'running':
                return 'Open';
            case 'requested':
            case 'stopped':
            case 'stop_requested':
            default:
                return 'Start';
        }
    }, [status]);

    const createdString = useMemo(() => {
        return new Date(create_date || '').toLocaleDateString();
    }, [create_date]);

    return (
        <Card mb={4} variant="outline">
            <CardHeader>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box display="flex" alignItems="center" mr="4">
                        {status === 'stop_requested' || status === 'requested' ? (
                            <Box w="120px" color="blue" display="flex" justifyContent="center">
                                <Spinner size="lg" />
                            </Box>
                        ) : (
                            <Box display="flex" flexDirection="column">
                                <Button
                                    onClick={() => onOpenJupyterNotebook(rest)}
                                    mr="4"
                                    colorScheme={color}
                                    w="120px"
                                >
                                    {buttonText}
                                </Button>
                                {status === 'running' && (
                                    <Button w="120px" mt="2" colorScheme="red">
                                        Stop
                                    </Button>
                                )}
                            </Box>
                        )}
                        <Box>
                            <Heading size="sm">{name}</Heading>
                            <Text fontSize="md" color="muted">
                                {desc}
                            </Text>
                            <Badge mt="1" padding={1}>
                                Created: {createdString}
                            </Badge>
                        </Box>
                    </Box>
                    <Box display="flex">
                        {showEditModal && (
                            <ProjectAnalysisListItemModalEdit
                                isOpen={showEditModal}
                                taskId={_id}
                                onClose={() => setShowEditModal(false)}
                            />
                        )}
                        <IconButton
                            onClick={() => setShowEditModal(true)}
                            colorScheme="orange"
                            mr="1"
                            aria-label="Edit"
                        >
                            <Edit />
                        </IconButton>
                        <IconButton colorScheme="red" aria-label="Delete">
                            <Trash />
                        </IconButton>
                    </Box>
                </Box>
            </CardHeader>
            <CardBody padding="0">
                <Box>
                    {status !== 'stopped' && (
                        <Alert status={alertStatus}>
                            <AlertIcon />
                            {status === 'ERROR' ? <Code>{status_msg}</Code> : <>{status_msg}</>}
                        </Alert>
                    )}
                </Box>
            </CardBody>
        </Card>
    );
}

export default ProjectAnalysisListItem;
