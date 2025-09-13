import { ITaskFile, taskFileQueries } from '@/hooks/taskFileQueries';
import { Icon, IconButton, Skeleton, Text, Th, Tr } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { Download, Folder, RefreshCcw } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { Fragment, useState } from 'react';
import TaskFileChakra from './TaskFileChakra';

function TaskDirectoryChakra({
    taskId,
    path,
    file,
    depth,
}: {
    taskId: string;
    path: string;
    file: ITaskFile;
    depth: number;
}) {
    const [loadDirectory, setLoadDirectory] = useState(false);
    const {
        data,
        isLoading: getFilesIsLoading,
        isError,
        refetch,
        isRefetching,
    } = useQuery(taskFileQueries.list(loadDirectory ? taskId : undefined, path));
    const prettySize = prettyBytes(file.attrs.size || 0);

    const handleSelect = () => {
        setLoadDirectory((prev) => !prev);
    };

    const handleDownload = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleRefresh = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        refetch();
    };

    return (
        <>
            <Tr _hover={{ bgColor: 'hover', cursor: 'pointer' }} onClick={handleSelect}>
                <Th whiteSpace="wrap" bgColor="R">
                    <Text fontFamily="Monaco" ml={depth * 4} textTransform="initial" fontSize="xs">
                        <Icon mr="2" color="primary" fontSize="16">
                            <Folder />
                        </Icon>
                        <IconButton
                            aria-label="download"
                            size="xs"
                            colorScheme="secondary"
                            mr="2"
                            w="20px"
                            minW="20px"
                            h="20px"
                            onClick={handleDownload}
                        >
                            <Download size={14} />
                        </IconButton>
                        <IconButton
                            aria-label="refresh"
                            size="xs"
                            colorScheme="secondary"
                            mr="2"
                            w="20px"
                            minW="20px"
                            h="20px"
                            onClick={handleRefresh}
                        >
                            <RefreshCcw size={14} />
                        </IconButton>
                        {file.filename || ''}
                    </Text>
                </Th>
                <Th w="100px" textAlign="left">
                    <Text fontWeight="normal" textTransform="initial" fontSize="xs">
                        {prettySize}
                    </Text>
                </Th>
                <Th width="100px" textAlign="left">
                    <Text fontWeight="normal" textTransform="initial" fontSize="xs">
                        {file.attrs.mode_string}
                    </Text>
                </Th>
            </Tr>
            {loadDirectory && (
                <>
                    {getFilesIsLoading || isRefetching ? (
                        <Tr>
                            <Th colSpan={3}>
                                <Skeleton w="100%" h="20px" />
                            </Th>
                        </Tr>
                    ) : isError ? (
                        <Tr>
                            <Th colSpan={3}>
                                <Text ml={depth * 4} color="error" textTransform="initial" fontSize="xs">
                                    There was an error
                                </Text>
                            </Th>
                        </Tr>
                    ) : (
                        <>
                            {data?.length === 0 && (
                                <Tr>
                                    <Th colSpan={3}>
                                        <Text
                                            color="warning"
                                            ml={(depth + 1) * 4}
                                            textTransform="initial"
                                            fontSize="xs"
                                        >
                                            No files
                                        </Text>
                                    </Th>
                                </Tr>
                            )}
                            {data?.map((file) => (
                                <Fragment key={file.filename}>
                                    {file.directory ? (
                                        <TaskDirectoryChakra
                                            depth={depth + 1}
                                            taskId={taskId || ''}
                                            path={`${path}/${file.filename}`}
                                            file={file}
                                        />
                                    ) : (
                                        <TaskFileChakra
                                            taskId={taskId || ''}
                                            path={`${path}/${file.filename}`}
                                            depth={depth + 1}
                                            file={file}
                                        />
                                    )}
                                </Fragment>
                            ))}
                        </>
                    )}
                </>
            )}
        </>
    );
}

export default TaskDirectoryChakra;
