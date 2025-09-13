import { Box, Skeleton, Table, TableContainer, Tbody, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { Fragment } from 'react';
import TaskDirectoryChakra from './TaskDirectoryChakra';
import TaskFileChakra from './TaskFileChakra';
import { taskFileQueries } from '@/hooks/taskFileQueries';

function DisplayTaskFiles({ taskId }: { taskId?: string }) {
    const { data, isLoading, isError } = useQuery(taskFileQueries.list(taskId, ''));

    if (isLoading) {
        return <Skeleton h="20px" w="100%" />;
    }

    if (isError) {
        return <Text size="xs">There was an error</Text>;
    }

    return (
        <Box>
            <TableContainer>
                <Table size="sm" variant="unstyled">
                    <Tbody>
                        {(data || []).map((file, index) => {
                            return (
                                <Fragment key={file.filename || index}>
                                    {file.directory ? (
                                        <TaskDirectoryChakra
                                            taskId={taskId || ''}
                                            depth={0}
                                            path={file.filename || ''}
                                            file={file}
                                        />
                                    ) : (
                                        <TaskFileChakra
                                            taskId={taskId || ''}
                                            path={file.filename || ''}
                                            file={file}
                                            depth={0}
                                        />
                                    )}
                                </Fragment>
                            );
                        })}
                    </Tbody>
                </Table>
            </TableContainer>
        </Box>
    );
}

export default DisplayTaskFiles;
