import Datatype from '@/components/Datatype';
import { IDataset } from '@/models/Dataset.model';
import { ITask } from '@/models/Instance.model';
import { CloseIcon } from '@chakra-ui/icons';
import { Badge, Box, IconButton, Text } from '@chakra-ui/react';

function AutocompleteSelectPlaygroundDatasetDisplay({
    dataset,
    task,
    onDelete,
}: {
    dataset: IDataset;
    task: ITask;
    onDelete?: (datasetId: string) => void;
}) {
    return (
        <Box key={dataset._id} py="1" display="flex" justifyContent="space-between" alignItems="center">
            <Box>
                <Box display="flex" textAlign="center">
                    {dataset.meta?.subject && <Text fontSize="sm">SUBJECT {dataset?.meta?.subject}</Text>}
                    {dataset.meta?.session && <Text fontSize="sm"> / SESSION {dataset.meta?.session}</Text>}
                    <Box ml="1">
                        <Datatype
                            size="sm"
                            name={dataset.datatype?.name || ''}
                            supportsJupyterNotebook={dataset.datatype?.groupAnalysis || false}
                            datatypeTags={dataset.datatype_tags || []}
                        />
                    </Box>
                </Box>
                <Box display="flex">
                    {task.name && (
                        <Text color="muted" fontSize="xs">
                            {task?.name || ''}
                        </Text>
                    )}
                    {task.name && dataset.desc && (
                        <Text mx="1" fontSize="xs">
                            |
                        </Text>
                    )}
                    {dataset.desc && (
                        <Text color="muted" fontSize="xs">
                            {dataset.desc}
                        </Text>
                    )}
                </Box>
                {(dataset.tags || []).map((tag) => (
                    <Badge mr="1" mb="1" size="xs" key={tag}>
                        {tag}
                    </Badge>
                ))}
            </Box>
            {onDelete && (
                <Box>
                    <IconButton
                        onClick={() => onDelete(dataset?._id || '')}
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
