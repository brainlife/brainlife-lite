import Datatype from '@/components/Datatype';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import { CloseIcon } from '@chakra-ui/icons';
import { Badge, Box, Icon, IconButton, Skeleton, Text, Tooltip } from '@chakra-ui/react';
import { ArrowRight, CheckIcon, Database, XIcon } from 'lucide-react';
import { useMemo, useRef } from 'react';
import { ITaskData } from '../ProjectWorkflow.types';

function AutocompleteSelectPlaygroundDatasetDisplay({
    taskData,
    onDelete,
}: {
    taskData: ITaskData;
    onDelete?: (taskData: ITaskData) => void;
}) {
    const ref = useRef(null);
    const { taskOutput, dataset, dtvTask } = taskData;
    const { data, isLoading } = useGetDataTypeById(taskOutput.datatype);
    const subject = taskOutput.meta?.subject;
    const session = taskOutput.meta?.session;

    if (isLoading) {
        return <Skeleton mb="2" w="100%" h="60px" />;
    }

    return (
        <Box display="flex" justifyContent="space-between" alignItems="center" py="2">
            <Box>
                <Box display="flex" alignItems="center">
                    <Box ref={ref} display="flex">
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
                        datatypeTags={taskData?.taskOutput?.datatype_tags || []}
                    />
                </Box>
                <Box>
                    {taskOutput && taskOutput.tags && taskOutput.tags.length > 0 && (
                        <Box display="flex" flexWrap="wrap">
                            {taskOutput.tags.map((tag) => (
                                <Badge mr="1" mb="1" size="xs" key={tag} color="gray">
                                    {tag}
                                </Badge>
                            ))}
                        </Box>
                    )}
                </Box>
            </Box>
            {onDelete && (
                <Box ml="4">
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
