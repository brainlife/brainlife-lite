import {
    Alert,
    AlertIcon,
    Badge,
    Box,
    Card,
    CardBody,
    CardHeader,
    Code,
    Heading,
    IconButton,
    Link,
    Spinner,
    Text,
} from '@chakra-ui/react';
import { Edit, PlayCircleIcon, StopCircleIcon, Trash } from 'lucide-react';
import { useMemo } from 'react';
import { IAnalysis } from '../../../hooks/useGetAnalyses';

function ProjectAnalysisListItem({ id, name, description, status, statusString, create_date }: IAnalysis) {
    const alertStatus = useMemo(() => {
        switch (status) {
            case 'ERROR':
                return 'error';
            case 'RUNNING':
                return 'success';
            case 'STARTED':
                return 'info';
            case 'STOPPED':
            default:
                return 'info';
        }
    }, [status]);

    const createdString = useMemo(() => {
        return new Date(create_date).toLocaleDateString();
    }, [create_date]);

    return (
        <Card mb={4}>
            <CardHeader>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box display="flex" alignItems="center" mr="4">
                        <IconButton isRound colorScheme="white" mr="4" aria-label="start/stop">
                            {status === 'RUNNING' ? (
                                <StopCircleIcon color="red" size={40} />
                            ) : status === 'ERROR' || status === 'STOPPED' ? (
                                <PlayCircleIcon color="green" size={40} />
                            ) : (
                                <Spinner color="blue" size="lg" />
                            )}
                        </IconButton>
                        <Box>
                            <Heading as={Link} color="primary" size="md">
                                {name}
                            </Heading>
                            <Text fontSize="md" color="muted">
                                {description}
                            </Text>
                            <Badge padding={1} mt="1" mr="1" colorScheme="primary">
                                ID: {id}
                            </Badge>
                            <Badge mt="1" padding={1}>
                                Created: {createdString}
                            </Badge>
                        </Box>
                    </Box>
                    <Box display="flex">
                        <IconButton colorScheme="orange" mr="1" aria-label="Edit">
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
                    {status !== 'STOPPED' && (
                        <Alert status={alertStatus}>
                            <AlertIcon />
                            {status === 'ERROR' ? <Code>{statusString}</Code> : <>{statusString}</>}
                        </Alert>
                    )}
                </Box>
            </CardBody>
        </Card>
    );
}

export default ProjectAnalysisListItem;
