import Datatype from '@/components/Datatype';
import TaskDataArchiveStatus, { EDatasetStatus } from '@/components/TaskDataArchiveStatus';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import { CloseIcon } from '@chakra-ui/icons';
import { Badge, Box, IconButton, Skeleton, Text } from '@chakra-ui/react';
import { useGetProjectDatasetByDatasetId } from '../store/Playground.store';

function AutocompleteSelectPlaygroundDatasetDisplay({
    datatypeId,
    tags = [],
    subject = '',
    session = '',
    datatypeTags = [],
    dataStatus,
    datasetId = '',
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
    dataStatus?: EDatasetStatus;
    onDelete?: (id: string) => void;
}) {
    const { data, isLoading } = useGetDataTypeById(datatypeId);
    const dataset = useGetProjectDatasetByDatasetId(datasetId);

    if (isLoading) {
        return <Skeleton mb="2" w="100%" h="60px" />;
    }

    return (
        <Box display="flex" justifyContent="space-between" alignItems="center" py="2">
            <Box>
                <Box display="flex" alignItems="center">
                    {dataset ? (
                        <TaskDataArchiveStatus datasetStatus={dataset.status} />
                    ) : (
                        <TaskDataArchiveStatus datasetStatus={dataStatus} />
                    )}
                    {subject && (
                        <Text fontSize="sm">
                            SUBJECT <b>{subject}</b>
                        </Text>
                    )}
                    {session && (
                        <Text fontSize="sm" ml="1">
                            / SESSION <b>{session}</b>
                        </Text>
                    )}
                </Box>
                <Box mb="2">
                    <Datatype
                        size="sm"
                        name={data?.name || ''}
                        supportsJupyterNotebook={data?.groupAnalysis || false}
                        datatypeTags={datatypeTags || []}
                    />
                </Box>
                <Box>
                    {tags.length > 0 && (
                        <Box display="flex" flexWrap="wrap">
                            {tags.map((tag) => (
                                <Badge mr="1" mb="1" size="xs" key={tag} color="gray">
                                    {tag}
                                </Badge>
                            ))}
                        </Box>
                    )}
                </Box>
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
    );
}

export default AutocompleteSelectPlaygroundDatasetDisplay;
