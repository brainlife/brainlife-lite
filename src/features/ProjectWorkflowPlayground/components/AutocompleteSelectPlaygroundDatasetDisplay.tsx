import Datatype from '@/components/Datatype';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import { CloseIcon } from '@chakra-ui/icons';
import { Badge, Box, Heading, Icon, IconButton, Skeleton, Text, Tooltip } from '@chakra-ui/react';
import { CheckIcon, Database, XIcon } from 'lucide-react';
import { useRef } from 'react';
import { ITaskData } from '../ProjectWorkflow.types';

function AutocompleteSelectPlaygroundDatasetDisplay({
    taskData,
    onDelete,
}: {
    taskData: ITaskData;
    onDelete?: (taskData: ITaskData) => void;
}) {
    const ref = useRef(null);
    const { task, taskOutput, dataset } = taskData;
    const { data, isLoading } = useGetDataTypeById(taskOutput.datatype);
    const subject = taskOutput.meta?.subject;
    const session = taskOutput.meta?.session;

    if (isLoading) {
        return <Skeleton mb="2" w="100%" h="60px" />;
    }

    return (
        <Box py="1" display="flex" justifyContent="space-between" alignItems="center">
            <Box>
                <Box display="flex" alignItems="center">
                    <Box ref={ref}>
                        {dataset ? (
                            <Tooltip
                                label="This data is archived"
                                shouldWrapChildren
                                portalProps={{ containerRef: ref }}
                            >
                                <Box mr="1" display="flex" alignItems="center">
                                    <Icon color="success">
                                        <Database />
                                    </Icon>
                                    <Icon fontSize="10" color="success">
                                        <CheckIcon />
                                    </Icon>
                                </Box>
                            </Tooltip>
                        ) : (
                            <Tooltip
                                label="This data is in the playground, but not your project. If you do not archive it, it will be removed"
                                shouldWrapChildren
                                portalProps={{ containerRef: ref }}
                            >
                                <Box mr="1" display="flex" alignItems="center">
                                    <Icon color="warning">
                                        <Database />
                                    </Icon>
                                    <Icon fontSize="10" color="warning">
                                        <XIcon />
                                    </Icon>
                                </Box>
                            </Tooltip>
                        )}
                    </Box>
                    {subject && <Text fontSize="sm">SUBJECT {subject}</Text>}
                    {session && <Text fontSize="sm"> / SESSION {session}</Text>}
                    <Box ml="1">
                        <Datatype
                            size="sm"
                            name={data?.name || ''}
                            supportsJupyterNotebook={data?.groupAnalysis || false}
                            datatypeTags={data?.datatype_tags || []}
                        />
                    </Box>
                </Box>
                <Box display="flex" alignItems="center">
                    {task.config?._tid && (
                        <Heading mr="2" fontSize="xs">
                            Task ID: {task.config?._tid}
                        </Heading>
                    )}
                    {task.name && (
                        <Text color="muted" fontSize="xs">
                            {task?.name || ''} {taskOutput.desc ? `- ${taskOutput.desc}` : ''}
                        </Text>
                    )}
                </Box>
                {(taskOutput.tags || []).map((tag) => (
                    <Badge mr="1" mb="1" size="xs" key={tag} color="gray">
                        {tag}
                    </Badge>
                ))}
            </Box>
            {onDelete && (
                <Box>
                    <IconButton
                        onClick={() => onDelete(taskData)}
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
