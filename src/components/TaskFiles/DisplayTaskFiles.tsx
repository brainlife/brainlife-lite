import useGetTaskFilesByTaskIdAndParam from '@/hooks/useGetTaskFilesByTaskIdAndParam';
import { Box, Skeleton, Table, TableContainer, Tbody, Text } from '@chakra-ui/react';
import { Fragment } from 'react';
import TaskDirectoryChakra from './TaskDirectoryChakra';
import TaskFileChakra from './TaskFileChakra';

function DisplayTaskFiles({ taskId }: { taskId?: string }) {
    const { data, isLoading, isError } = useGetTaskFilesByTaskIdAndParam(taskId, '');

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
