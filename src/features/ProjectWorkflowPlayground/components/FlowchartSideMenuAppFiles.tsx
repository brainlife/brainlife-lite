import TaskFiles from '@/components/TaskFiles/TaskFiles';
import useGetTaskFilesByTaskId from '@/hooks/useGetTaskFilesByTaskId';
import { ITask } from '@/models/Instance.model';
import { Box, Skeleton, Text } from '@chakra-ui/react';

function FlowchartSideMenuAppFiles({ task }: { task: ITask }) {}

export default FlowchartSideMenuAppFiles;
