import useGetTaskFilesByTaskId from '@/hooks/useGetTaskFilesByTaskId';
import { ITask } from '@/models/Instance.model';
import { Box } from '@chakra-ui/react';

function FlowchartSideMenuAppFiles({ task }: { task: ITask }) {
    const { data } = useGetTaskFilesByTaskId(task._id);
    console.log({ data });
    return <Box></Box>;
}

export default FlowchartSideMenuAppFiles;
