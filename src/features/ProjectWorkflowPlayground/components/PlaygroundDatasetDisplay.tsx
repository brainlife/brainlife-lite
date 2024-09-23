import Datatype from '@/components/Datatype';
import TaskDataArchiveStatus, { EDatasetStatus } from '@/components/TaskDataArchiveStatus';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import { CloseIcon } from '@chakra-ui/icons';
import { Badge, Box, IconButton, Skeleton, Text } from '@chakra-ui/react';
import { useMemo } from 'react';
import { useGetProjectDatasetByDatasetId, useGetStoreTaskByTaskId } from '../store/Playground.store';
import { ETaskStatus } from '@/models/Instance.model';

function PlaygroundDatasetDisplay({
    datatypeId,
    tags = [],
    subject = '',
    session = '',
    datatypeTags = [],
    dataStatus,
    datasetId = '',
    taskId = '',
    onDelete,
    id,
}: {
    id?: string;
    datatypeId?: string;
    session?: string;
    subject?: string;
    datatypeTags?: string[];
    tags?: string[];
    datasetId?: string;
    taskId?: string;
    dataStatus?: EDatasetStatus;
    onDelete?: (id: string) => void;
}) {
    const { data, isLoading } = useGetDataTypeById(datatypeId);
    const dataset = useGetProjectDatasetByDatasetId(datasetId);
    const task = useGetStoreTaskByTaskId(taskId);

    const displayedStatus = useMemo(() => {
        if (dataStatus) {
            return dataStatus;
        } else if (task?.status === ETaskStatus.RUNNING || task?.status === ETaskStatus.RUNNING_SYNC) {
            return EDatasetStatus.RUNNING;
        } else if (task?.status === ETaskStatus.WAITING || task?.status === ETaskStatus.REQUESTED) {
            return EDatasetStatus.WAITING;
        } else if (task?.status === ETaskStatus.FAILED) {
            if (datasetId) {
                return EDatasetStatus.FAILED_BUT_STORED;
            } else {
                return EDatasetStatus.FAILED;
            }
        } else if (dataset?.status) {
            return dataset?.status;
        }

        return undefined;
    }, [dataStatus, dataset?.status, datasetId, task?.status]);

    if (isLoading) {
        return <Skeleton mb="2" w="100%" h="60px" />;
    }

    const source = dataset?.prov?.task?.name || task?.name;

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" py="2">
                <Box>
                    <Box display="flex" alignItems="center">
                        <TaskDataArchiveStatus datasetStatus={displayedStatus} />
                        {subject && (
                            <Text fontSize="sm" whiteSpace="nowrap">
                                SUBJECT <b>{subject}</b>
                            </Text>
                        )}
                        {session && (
                            <Text fontSize="sm" ml="1" whiteSpace="nowrap">
                                / SESSION <b>{session}</b>
                            </Text>
                        )}
                        {source && (
                            <Text ml="4" fontSize="xs" color="muted">
                                Source: {source}
                            </Text>
                        )}
                    </Box>
                    <Box>
                        <Datatype
                            size="sm"
                            name={data?.name || ''}
                            supportsJupyterNotebook={data?.groupAnalysis || false}
                            datatypeTags={datatypeTags || []}
                        />
                    </Box>
                    {tags.length > 0 && (
                        <Box display="flex" flexWrap="wrap" mt="2">
                            {tags.map((tag) => (
                                <Badge mr="1" mb="1" size="xs" key={tag} color="gray">
                                    {tag}
                                </Badge>
                            ))}
                        </Box>
                    )}
                </Box>
                {id && onDelete && (
                    <Box ml="4">
                        <IconButton
                            onClick={() => onDelete(id)}
                            colorScheme="red"
                            size="xs"
                            aria-label="delete"
                            icon={<CloseIcon />}
                        />
                    </Box>
                )}
            </Box>
            {/* <Box>Future validation here</Box> */}
        </Box>
    );
}

export default PlaygroundDatasetDisplay;
